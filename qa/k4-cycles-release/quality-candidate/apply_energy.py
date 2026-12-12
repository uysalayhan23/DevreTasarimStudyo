"""Add the read-only energy-flow panel to the exact prior K4 review candidate."""
import hashlib, sys
from pathlib import Path
BASE='df965d7f023fc85a9c521a776fe88b3a65cf5b0ab2d68ef002e3134bc5e5d5df'
ANCHOR=b'  k4Principles();\n  function suspend()'
def transform(raw,source):
    if hashlib.sha256(raw).hexdigest()!=BASE: raise ValueError('Wrong candidate identity')
    if raw.count(ANCHOR)!=1 or b'function k4EnergyFlow' in raw: raise ValueError('Wrong insertion boundary')
    if not source.startswith('function k4EnergyFlow(){') or '</script' in source.lower(): raise ValueError('Invalid source')
    repl=b'  k4Principles();\n'+source.strip().encode()+b'\n  k4EnergyFlow();\n  function suspend()'
    out=raw.replace(ANCHOR,repl,1)
    if out.replace(repl,ANCHOR,1)!=raw: raise ValueError('Non-additive change')
    return out
if __name__=='__main__':
    a,b=map(Path,sys.argv[1:]);out=transform(a.read_bytes(),Path(__file__).with_name('energy-flow.js').read_text())
    with b.open('xb') as f:f.write(out)
    print(len(out),hashlib.sha256(out).hexdigest())
