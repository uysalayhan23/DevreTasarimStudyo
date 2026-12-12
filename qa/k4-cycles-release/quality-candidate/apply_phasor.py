"""Append phasor guide to the exact terminal-review candidate; no dashboard changes."""
import hashlib,sys
from pathlib import Path
BASE='992276067ccf1f5b00ceef2c64f318a9234dd9f5517f2866f8ab3e7b0202192e'
ANCHOR=b'  k4TerminalGuide();\n  function suspend()'
def transform(raw,source):
    if hashlib.sha256(raw).hexdigest()!=BASE: raise ValueError('Wrong candidate identity')
    if raw.count(ANCHOR)!=1 or b'function k4PhasorGuide' in raw: raise ValueError('Wrong insertion boundary')
    if not source.startswith('function k4PhasorGuide(){') or '</script' in source.lower(): raise ValueError('Invalid source')
    repl=b'  k4TerminalGuide();\n'+source.strip().encode()+b'\n  k4PhasorGuide();\n  function suspend()'
    out=raw.replace(ANCHOR,repl,1)
    if out.replace(repl,ANCHOR,1)!=raw: raise ValueError('Non-additive change')
    return out
if __name__=='__main__':
    a,b=map(Path,sys.argv[1:]);out=transform(a.read_bytes(),Path(__file__).with_name('phasor-guide.js').read_text())
    with b.open('xb') as f:f.write(out)
    print(len(out),hashlib.sha256(out).hexdigest())
