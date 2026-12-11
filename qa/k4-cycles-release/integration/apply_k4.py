"""Developer-only, local candidate overlay. No git write, CI, network or installation."""
import hashlib, os, sys, tempfile
from pathlib import Path
BASE_BLOB='19f5350eb89a4121c3d407dfb9dda3cf4ba47912'
CANDIDATE_BLOB='3a596c9375cf47bcf253630887dafa2ee657f5e4'
PRODUCT_SHA='263f0a94637903ebac4327b89d7ab06a1eeeec5574ac19537b0a198882c50707'
ANCHOR='          <p><a href="tutorial-labs-wiring.html" style="display:inline-block;padding:10px 14px;border:1px solid #8296a2;border-radius:7px;background:#fff;color:#075d68;font-weight:600">Bağımsız Terminal Atölyesi · VISUAL08-A</a></p>'.encode()
LINK='          <p id="labK4Entry"><a href="lab-k4/index.html" target="_blank" rel="noopener" style="display:inline-block;padding:12px 16px;border:1px solid #8296a2;border-radius:7px;background:#fff;color:#075d68;font-weight:600">Motorlar ve Transformatörler · K4 Laboratuvarını aç ↗</a><br><small>Asenkron motor, transformatör ve zigzag deneyleri. Ayrı sekmede çalışır; mevcut DTS projesini değiştirmez. Sanal eğitim ortamıdır, gerçek bağlantı izni değildir.</small></p>'.encode()
def git_blob(b): return hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()
def transform(b, strict=True):
    if strict and git_blob(b)!=BASE_BLOB: raise ValueError('Dashboard blob differs from accepted integration base; rebase and review required')
    if b.count(ANCHOR)!=1 or b'labK4Entry' in b or b'lab-k4/index.html' in b: raise ValueError('Missing/duplicate anchor or K4 entry')
    if ANCHOR+b'\r\n' in b: sep=b'\r\n'
    elif ANCHOR+b'\n' in b: sep=b'\n'
    else: raise ValueError('Unexpected anchor line ending')
    after=b.replace(ANCHOR+sep,ANCHOR+sep+LINK+sep,1)
    if after.replace(LINK+sep,b'',1)!=b: raise ValueError('Non-additive modification')
    if strict and git_blob(after)!=CANDIDATE_BLOB: raise ValueError('Candidate identity mismatch')
    return after

def apply(root, source):
    root=Path(root).resolve(); dist=root/'dist'; dashboard=dist/'index.html'; target=dist/'lab-k4'
    if dist.is_symlink() or dashboard.is_symlink() or target.exists() or target.is_symlink(): raise ValueError('Unsafe existing target or symlink')
    original=dashboard.read_bytes(); candidate=transform(original)
    product=Path(source).read_bytes()
    if hashlib.sha256(product).hexdigest()!=PRODUCT_SHA: raise ValueError('K4 product identity mismatch')
    with tempfile.TemporaryDirectory(prefix='.k4-stage-',dir=dist) as tmp:
        tmp=Path(tmp); lab=tmp/'lab-k4'; lab.mkdir(); (lab/'index.html').write_bytes(product); patch=tmp/'index.html'; patch.write_bytes(candidate)
        if dashboard.read_bytes()!=original or target.exists(): raise ValueError('Destination changed during staging')
        lab.rename(target)
        try: os.replace(patch,dashboard)
        except Exception:
            (target/'index.html').unlink(); target.rmdir(); raise
    assert dashboard.read_bytes()==candidate and (target/'index.html').read_bytes()==product
    return {'before_blob':git_blob(original),'after_blob':git_blob(candidate),'product_sha256':PRODUCT_SHA,'modified':['dist/index.html'],'added':['dist/lab-k4/index.html']}
if __name__=='__main__':
    if len(sys.argv)!=3: raise SystemExit('Usage: python apply_k4.py PATH_TO_ISOLATED_DTS_COPY PREPARED_K4_INDEX')
    print(apply(sys.argv[1],sys.argv[2]))
