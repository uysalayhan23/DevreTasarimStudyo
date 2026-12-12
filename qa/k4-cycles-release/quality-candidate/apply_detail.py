"""K4 4K inspection candidate; exact accepted integrated base, no dashboard writes."""
import hashlib, json, sys
from pathlib import Path
BASE = '263f0a94637903ebac4327b89d7ab06a1eeeec5574ac19537b0a198882c50707'
ANCHOR = b'f.srcdoc=pages[k];'
def transform(source, viewer):
    if hashlib.sha256(source).hexdigest() != BASE: raise ValueError('Wrong integrated K4 baseline')
    if source.count(ANCHOR) != 1 or b'function k4DetailViewer' in source: raise ValueError('Ambiguous anchor')
    if not viewer.startswith('function k4DetailViewer(){') or '</script' in viewer.lower(): raise ValueError('Invalid viewer source')
    # Only change the iframe construction statement; the original embedded pages remain byte-identical.
    insertion = ('const detail='+viewer.strip()+';const end="</body></html>";'
                 'if(!pages[k].endsWith(end))throw Error("K4 page boundary");'
                 'f.srcdoc=pages[k].slice(0,-end.length)+"<script>("+detail.toString()+")();</"+"script>"+end;').encode('utf-8')
    result=source.replace(ANCHOR,insertion,1)
    if result.replace(insertion,ANCHOR,1)!=source: raise ValueError('Unrelated bytes changed')
    return result
if __name__=='__main__':
    if len(sys.argv)!=3: raise SystemExit('Usage: python apply_detail.py ACCEPTED_INTEGRATED_HTML OUTPUT_HTML')
    viewer=Path(__file__).with_name('detail-viewer.js').read_text(encoding='utf-8')
    source,target=map(Path,sys.argv[1:]);result=transform(source.read_bytes(),viewer)
    with target.open('xb') as out:out.write(result)
    print(len(result),hashlib.sha256(result).hexdigest())
