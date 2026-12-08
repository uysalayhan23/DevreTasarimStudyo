import json,sys,hashlib,os,tempfile
from pathlib import Path
from decode_chunk import blob

def verify(root,entry):
 name=entry['directory']; path=entry['path']
 if name not in ('simulation','app') or path!=f'dist/{name}.js' or entry['mode']!='100644':raise ValueError('unexpected source path/mode')
 off=0;missing=[];valid=[];parts=[]
 for c in entry['chunks']:
  if c['offset']!=off or c['bytes']!=min(8192,entry['bytes']-off) or c['bytes']<=0:raise ValueError('invalid manifest ordering/length')
  f=root/name/f'{off:05d}.bin';off+=c['bytes']
  if not f.is_file():missing.append(c['offset']);continue
  b=f.read_bytes()
  if len(b)!=c['bytes'] or blob(b)!=c['blob']:raise ValueError(f'chunk mismatch: {f}')
  if 'sha256' in c and hashlib.sha256(b).hexdigest()!=c['sha256']:raise ValueError('SHA256 mismatch')
  valid.append(c['offset']);parts.append(b)
 if off!=entry['bytes']:raise ValueError('incomplete manifest')
 if missing:return {'path':path,'valid':valid,'missing':missing,'complete':False},None
 raw=b''.join(parts)
 if len(raw)!=entry['bytes'] or blob(raw)!=entry['blob']:raise ValueError('full blob mismatch')
 return {'path':path,'valid':valid,'missing':[],'complete':True,'sha256':hashlib.sha256(raw).hexdigest()},raw

def run(root,out):
 manifest=json.loads((root/'chunk-manifest.json').read_text());results=[];payloads=[]
 for entry in manifest['files']:
  report,raw=verify(root,entry);results.append(report);payloads.append((entry,raw))
 # A partial or corrupt transfer cannot overwrite either product file.
 if all(r['complete'] for r in results):
  for entry,raw in payloads:
   f=out/entry['path'];f.parent.mkdir(parents=True,exist_ok=True)
   with tempfile.NamedTemporaryFile(dir=f.parent,delete=False) as t:t.write(raw);tmp=Path(t.name)
   tmp.chmod(0o644);os.replace(tmp,f)
 return results
if __name__=='__main__':
 root=Path(__file__).parent;out=root/'complete';r=run(root,out);print(json.dumps(r,indent=2));sys.exit(0 if all(x['complete'] for x in r) else 2)
