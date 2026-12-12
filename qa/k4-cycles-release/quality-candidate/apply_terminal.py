"""Append terminal tracing to the exact prior K4 review candidate."""
import hashlib,sys
from pathlib import Path
BASE='7646b874d36fc69b3c4485a97013db9acf8af0b2c0c23f7140a843561db3fab6'
ANCHOR=b'  k4EnergyFlow();\n  function suspend()'
def transform(raw,source):
    if hashlib.sha256(raw).hexdigest()!=BASE: raise ValueError('Wrong candidate identity')
    if raw.count(ANCHOR)!=1 or b'function k4TerminalGuide' in raw: raise ValueError('Wrong insertion boundary')
    if not source.startswith('function k4TerminalGuide(){') or '</script' in source.lower(): raise ValueError('Invalid source')
    repl=b'  k4EnergyFlow();\n'+source.strip().encode()+b'\n  k4TerminalGuide();\n  function suspend()'
    out=raw.replace(ANCHOR,repl,1)
    if out.replace(repl,ANCHOR,1)!=raw: raise ValueError('Non-additive change')
    return out
if __name__=='__main__':
    a,b=map(Path,sys.argv[1:]);out=transform(a.read_bytes(),Path(__file__).with_name('terminal-guide.js').read_text())
    with b.open('xb') as f:f.write(out)
    print(len(out),hashlib.sha256(out).hexdigest())
