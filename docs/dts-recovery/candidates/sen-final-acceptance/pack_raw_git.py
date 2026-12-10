"""Package exact raw Git blobs without checkout/archiver line-ending conversion."""
import hashlib, subprocess, sys, zipfile
from pathlib import Path, PurePosixPath

tree, out = sys.argv[1:3]
assert tree == 'b401414b034498fc1ff986d6b22621ed050e07ca'
entries = subprocess.check_output(['git','ls-tree','-r','-z',tree]).split(b'\0')
entries = [e for e in entries if e]
assert len(entries) == 813
seen = set()
proc = subprocess.Popen(['git','cat-file','--batch'], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
try:
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for entry in entries:
            meta, name = entry.split(b'\t',1)
            mode, kind, oid = meta.split()
            assert mode == b'100644' and kind == b'blob'
            path = name.decode('utf-8')
            parts = PurePosixPath(path).parts
            assert parts and not path.startswith('/') and '\\' not in path and '..' not in parts and not any(':' in x for x in parts)
            assert path.casefold() not in seen
            seen.add(path.casefold())
            proc.stdin.write(oid+b'\n'); proc.stdin.flush()
            header = proc.stdout.readline().strip().split()
            assert header[:2] == [oid,b'blob'] and len(header)==3
            size=int(header[2]); data=proc.stdout.read(size)
            assert len(data)==size and proc.stdout.read(1)==b'\n'
            assert hashlib.sha1(b'blob '+str(size).encode()+b'\0'+data).hexdigest().encode()==oid
            info=zipfile.ZipInfo(path); info.create_system=3; info.external_attr=0o100644<<16
            z.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=6)
    proc.stdin.close()
    assert proc.wait()==0
finally:
    if proc.poll() is None: proc.kill(); proc.wait()
print('Verified exact raw Git blobs:',len(seen))
