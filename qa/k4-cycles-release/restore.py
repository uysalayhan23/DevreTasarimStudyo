"""K4 release recovery. No render, network, or end-user dependencies.
Usage: python restore.py BASE_DIRECTORY OUTPUT_DIRECTORY
Place this script, transport.json, parts/ next to one another in the repository.
BASE_DIRECTORY is the verified qa/k4-q2-studio/product restored by its existing restore.py.
"""
import base64, hashlib, json, re, sys, tempfile, zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parent
EXPECTED_DELTA = 'c7fdce593181dce676dd83cb0f62065b15b87e408a8d8eb230a374c31c2be103'
EXPECTED_INDEX = '915e91d150e8c74f4ebbe8e380b2d4326bfeb43e6430dff62a0533fec5a2d99c'

def sha(b): return hashlib.sha256(b).hexdigest()
def require(condition, why):
    if not condition: raise ValueError(why)
def safe(name):
    p = PurePosixPath(name)
    require(not p.is_absolute() and '..' not in p.parts and '\\' not in name and ':' not in name and bool(p.parts), 'Unsafe path: '+name)
    return p

def join_delta(root):
    m=json.loads((root/'transport.json').read_text(encoding='utf-8'))
    require(m['archive_sha256']==EXPECTED_DELTA and m['archive_bytes']==12829045 and len(m['parts'])==17, 'Wrong transport identity')
    out=[]
    for i,p in enumerate(m['parts']):
        require(p['path']==f'parts/{i:02d}.bin', 'Part order or path')
        b=(root/safe(p['path'])).read_bytes()
        git_sha=hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()
        require(len(b)==p['bytes'] and sha(b)==p['sha256'] and git_sha==p['git_blob_sha1'], 'Corrupt part: '+p['path'])
        out.append(b)
    delta=b''.join(out)
    require(len(delta)==m['archive_bytes'] and sha(delta)==EXPECTED_DELTA, 'Joined delta integrity')
    return delta

def restore(root,base,output):
    base,output=Path(base).resolve(),Path(output).resolve()
    require(base.is_dir(), 'Missing restored base directory')
    require(not output.exists(), 'Destination already exists')
    delta=join_delta(root)
    from io import BytesIO
    with zipfile.ZipFile(BytesIO(delta)) as z:
        require(z.testzip() is None, 'Delta CRC')
        m=json.loads(z.read('transfer.json'))
        index=(base/'index.html').read_bytes()
        require(sha(index)==m['base_index_sha256'], 'Wrong historical base')
        replacements={base64.b64encode((base/'kanit/q2-studio'/f'{key}.jpg').read_bytes()):base64.b64encode(z.read(f'payload/kanit/cycles/{key}.jpg')) for key in m['image_keys']}
        seen=set()
        def repl(match):
            k=match[1]
            if k in replacements: seen.add(k)
            return b'data:image/jpeg;base64,'+replacements.get(k,k)
        rebuilt=re.sub(rb'data:image/jpeg;base64,([A-Za-z0-9+/=]+)',repl,index)
        require(seen==set(replacements) and sha(rebuilt)==EXPECTED_INDEX, 'Rebuilt HTML identity')
        files={}
        for name,ref in m['files'].items():
            safe(name)
            kind=ref['kind']
            if kind=='base': b=(base/safe(ref['path'])).read_bytes()
            elif kind=='payload': b=z.read('payload/'+str(safe(ref['path'])))
            elif kind=='rebuild': b=rebuilt
            else: raise ValueError('Unknown storage kind')
            require(len(b)==ref['bytes'] and sha(b)==ref['sha256'],'File integrity: '+name)
            files[name]=b
        manifest=json.loads(files['MANIFEST.json'])
        require(len(files)==35 and set(manifest)==set(files)-{'MANIFEST.json'},'Manifest file set')
        for name,ref in manifest.items():
            require(len(files[name])==ref['bytes'] and sha(files[name])==ref['sha256'],'Product manifest: '+name)
    output.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='.k4-publish-',dir=output.parent) as temp:
        candidate=Path(temp)/'product';candidate.mkdir()
        for name,b in files.items():
            path=candidate/safe(name);path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(b)
        require(not output.exists(),'Destination appeared')
        candidate.rename(output)
    return len(files)

if __name__=='__main__':
    if len(sys.argv)!=3: raise SystemExit(__doc__)
    print('Exact accepted K4 release files restored:',restore(ROOT,sys.argv[1],sys.argv[2]))
