#!/usr/bin/env python3
"""Independent WP-019 runtime ZIP acceptance oracle. No import from package.py."""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import stat
import subprocess
import sys
import tempfile
import warnings
import zipfile

ROOT = Path(__file__).resolve().parent.parent
PROFILE = 'runtime-allowlist-v1'
PREFIX = 'Devre_Tasarim_Studyosu/'
ROOT_FILES = frozenset('''BASLAT.bat BASLAT.html KISAYOL_OLUSTUR.bat KULLANIM.txt README.md ACS800_KILAVUZU.md V20_KILAVUZU.md YENILIKLER_v1.19.0.md Belgeler/ABB_ACS800_FW_RevL.pdf Belgeler/ABB_ACS800_HW_RevF.pdf'''.split())
ROOT_DIRS = frozenset(('dist', 'Ornekler', 'Kaydedilen_Projeler', 'third_party'))
REQUIRED = ROOT_FILES | frozenset('''dist/index.html dist/app.js dist/library.js dist/materials-v113.js dist/materials-v115.js dist/assets/dts-shortcut.ico dist/assets/products/siemens-5sl6116-7-user-front-v11920.webp dist/assets/products/omron-my-relay-v11920.webp Ornekler/K1_S2_Muhurleme.odsdevre Kaydedilen_Projeler/01_Kumanda_Muhurleme.odsdevre third_party/arduino/LICENSE-LGPL-2.1.txt'''.split())
IGNORE_DIRS = frozenset(('.git','build','node_modules','__pycache__'))
FORBIDDEN_DIRS = frozenset(('tests','scripts','tools','docs','.github')) | IGNORE_DIRS
IGNORE_FILES = frozenset(('.ds_store','thumbs.db','desktop.ini','.env'))
AUDIT_FILES = frozenset(('agents.md','v1.19.20_master_quality_agent_program_locked.md'))

class ContractError(ValueError):
    pass

def require(ok, message):
    if not ok:
        raise ContractError(message)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def allowed(name):
    return name in ROOT_FILES or (('/' in name) and name.split('/',1)[0] in ROOT_DIRS)

def ignored(name):
    parts = name.split('/')
    leaf = parts[-1].lower()
    return any(x.lower() in IGNORE_DIRS for x in parts) or leaf in IGNORE_FILES or leaf.startswith('.env.') or leaf.endswith('.pyc')

def safe_name(name):
    require(isinstance(name,str) and bool(name), 'invalid path')
    parts = name.split('/')
    require(not any(not p or p in ('.','..') or p.endswith((' ','.')) or re.search(r'[\\:\x00-\x1f<>"|?*]',p) for p in parts), 'unsafe Windows path: '+name)
    require(not any(re.fullmatch(r'(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?',p,re.I) for p in parts), 'reserved Windows name: '+name)
    require(allowed(name) and not ignored(name), 'outside runtime policy: '+name)
    require(not any(p.lower() in FORBIDDEN_DIRS for p in parts), 'developer directory: '+name)
    leaf = parts[-1].lower()
    require(leaf not in AUDIT_FILES and not leaf.startswith(('dogrulama_','dosya_listesi_')), 'audit file: '+name)

def check_names(names):
    require(type(names) is list, 'entries is not a list')
    folded = set()
    for n in names:
        safe_name(n)
        key = n.casefold()
        require(key not in folded, 'duplicate or case collision: '+n)
        folded.add(key)
    require(names == sorted(names), 'non-deterministic path order')

def inventory(root=ROOT):
    # Use Git index when present, otherwise independently walk only runtime roots.
    # Do not ask the packager which entries are expected.
    if (root/'.git').exists():
        raw = subprocess.check_output(['git','ls-files','--cached','-z'],cwd=root)
        names = [p for p in raw.decode('utf-8').split('\0') if p and allowed(p) and not ignored(p)]
    else:
        names = [p for p in ROOT_FILES if (root/p).is_file() or (root/p).is_symlink()]
        for directory in ROOT_DIRS:
            start = root/directory
            require(start.is_dir() and not start.is_symlink(), 'missing or linked runtime root: '+directory)
            for current,dirs,files in os.walk(start,followlinks=False):
                dirs[:] = [d for d in dirs if d.lower() not in IGNORE_DIRS]
                for d in dirs:
                    require(not (Path(current)/d).is_symlink(), 'linked runtime directory: '+d)
                for f in files:
                    n = (Path(current)/f).relative_to(root).as_posix()
                    if not ignored(n): names.append(n)
    names.sort()
    check_names(names)
    require(REQUIRED <= set(names), 'required files missing: '+str(sorted(REQUIRED-set(names))))
    for n in names:
        p = root/n
        require(p.is_file() and not any((root/Path(*PurePosixPath(n).parts[:i])).is_symlink() for i in range(1,len(PurePosixPath(n).parts)+1)), 'missing or linked source: '+n)
        require(p.resolve().is_relative_to(root.resolve()), 'source escaped runtime root: '+n)
    return names

def check_manifest(manifest, expected):
    require(isinstance(manifest,dict) and manifest.get('profile')==PROFILE, 'wrong profile')
    names = manifest.get('entries')
    check_names(names)
    require(type(manifest.get('files')) is int and manifest['files']==len(names), 'manifest count mismatch')
    require(names==expected, 'manifest differs: missing='+str(sorted(set(expected)-set(names)))+' extra='+str(sorted(set(names)-set(expected))))

def verify_zip(path, expected, read_source):
    """Validate actual bytes against independent source; never extract untrusted paths."""
    with zipfile.ZipFile(path) as z:
        infos = z.infolist()
        require(all(i.filename.startswith(PREFIX) and not i.is_dir() for i in infos), 'wrong archive root or directory entry')
        names = [i.filename[len(PREFIX):] for i in infos]
        check_names(names)
        require(names==expected, 'ZIP scope differs from independent inventory')
        require(z.testzip() is None, 'ZIP CRC failure')
        for i,n in zip(infos,names):
            require(not (i.flag_bits&1) and stat.S_IFMT(i.external_attr>>16) in (0,stat.S_IFREG), 'encrypted or special archive entry: '+n)
            data = read_source(n)
            require(i.file_size==len(data) and z.read(i)==data, 'ZIP/source bytes differ: '+n)
    return len(expected)

def run_actual():
    expected = inventory()
    listed = subprocess.run([sys.executable,str(ROOT/'scripts/package.py'),'--list'],cwd=ROOT,check=True,capture_output=True,text=True,encoding='utf-8')
    check_manifest(json.loads(listed.stdout),expected)
    # The real shipping packager is executed; neither its report nor its list is the oracle.
    with tempfile.TemporaryDirectory(prefix='dts-wp019-') as tmp:
        dest=Path(tmp)/'actual.zip'
        subprocess.run([sys.executable,str(ROOT/'scripts/package.py'),'--output',str(dest)],cwd=ROOT,check=True,capture_output=True)
        verify_zip(dest,expected,lambda n:(ROOT/n).read_bytes())
        report=json.loads(dest.with_suffix('.json').read_text(encoding='utf-8'))
        records=[{'path':n,'bytes':(ROOT/n).stat().st_size,'sha256':sha((ROOT/n).read_bytes())} for n in expected]
        require(report['profile']==PROFILE and report['files']==len(expected) and report['entries']==records,'package report differs')
        digest=sha(dest.read_bytes())
        require(report['bytes']==dest.stat().st_size and report['sha256']==digest and report['zip']==dest.name,'archive digest report differs')
        require(dest.with_suffix('.sha256').read_text(encoding='utf-8').split()==[digest,dest.name],'SHA256 sidecar differs')
        print(json.dumps({'files':len(expected),'sha256':digest,'crc':'PASS','source_bytes':'PASS','report':'PASS'}))

def rejects(fn):
    try: fn()
    except (ContractError,zipfile.BadZipFile): return
    raise AssertionError('negative fixture unexpectedly accepted')

def negative(group):
    source={'dist/a.js':b'alpha','dist/b.js':b'beta'}
    expected=sorted(source)
    def manifest(names,files=None):return {'profile':PROFILE,'files':len(names) if files is None else files,'entries':names}
    if group=='manifest':
        check_manifest(manifest(expected),expected)
        for names in ([expected[0]],expected+['dist/c.js'],[expected[0],expected[0]],list(reversed(expected)),['dist/A.js',*expected]):
            rejects(lambda:check_manifest(manifest(names),expected))
        rejects(lambda:check_manifest(manifest(expected,999),expected))
    elif group=='paths':
        for n in ('../dist/a.js','/dist/a.js','dist/../a.js','dist//a.js','dist\\a.js','dist/./a.js','dist/AUX.js','dist/a.js:stream','dist/a.js.','tests/a.js','dist/tests/a.js','dist/.env','dist/AGENTS.md','dist/DOGRULAMA_v1.json','dist/.github/a','dist/build/a.js'):
            rejects(lambda:safe_name(n))
    elif group in ('zip-scope','zip-bytes'):
        with tempfile.TemporaryDirectory(prefix='dts-wp019-negative-') as tmp:
            dest=Path(tmp)/'fixture.zip'
            def make(rows):
                with warnings.catch_warnings():
                    warnings.simplefilter('ignore',UserWarning)
                    with zipfile.ZipFile(dest,'w',compression=zipfile.ZIP_STORED) as z:
                        for n,b in rows:z.writestr(PREFIX+n,b)
            rows=list(source.items()); read=source.__getitem__
            make(rows);verify_zip(dest,expected,read)
            if group=='zip-scope':
                for bad in (rows[:1],rows+[('dist/c.js',b'extra')],rows+[rows[0]],rows+[('dist/A.js',b'case')],rows+[('../escape',b'bad')],rows+[('dist/tests/a.js',b'bad')]):
                    make(bad);rejects(lambda:verify_zip(dest,expected,read))
            else:
                make([('dist/a.js',b'ALPHA'),rows[1]]);rejects(lambda:verify_zip(dest,expected,read))
                make(rows);data=bytearray(dest.read_bytes());i=data.index(b'alpha');data[i]^=1;dest.write_bytes(data);rejects(lambda:verify_zip(dest,expected,read))
    else:raise AssertionError(group)
    print(json.dumps({'negative_group':group,'result':'PASS'}))

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('command',choices=['inventory','actual','manifest','paths','zip-scope','zip-bytes']);args=parser.parse_args()
    if args.command=='inventory':print(json.dumps(inventory(),ensure_ascii=True))
    elif args.command=='actual':run_actual()
    else:negative(args.command)
