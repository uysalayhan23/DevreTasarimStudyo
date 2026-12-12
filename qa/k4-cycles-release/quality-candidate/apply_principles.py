"""Add the principles panel to the prior reviewed K4 candidate, not to the shared dashboard."""
import hashlib, sys
from pathlib import Path
BASE='cfe179657d26560be57273422caac2b43d55b59936f1110626ff0badf1d5a962'
ANCHOR=b'  k4PartGuide();\n  function suspend()'
def transform(raw, source):
    if hashlib.sha256(raw).hexdigest()!=BASE: raise ValueError('Wrong K4 part-guide baseline')
    if raw.count(ANCHOR)!=1 or b'function k4Principles' in raw: raise ValueError('Wrong injection boundary')
    if not source.startswith('function k4Principles(){') or '</script' in source.lower(): raise ValueError('Invalid source')
    repl=b'  k4PartGuide();\n'+source.strip().encode()+b'\n  k4Principles();\n  function suspend()'
    out=raw.replace(ANCHOR,repl,1)
    if out.replace(repl,ANCHOR,1)!=raw: raise ValueError('Unrelated bytes changed')
    return out
if __name__=='__main__':
    a,b=map(Path,sys.argv[1:]);out=transform(a.read_bytes(),Path(__file__).with_name('principles.js').read_text())
    with b.open('xb') as f:f.write(out)
    print(len(out),hashlib.sha256(out).hexdigest())
