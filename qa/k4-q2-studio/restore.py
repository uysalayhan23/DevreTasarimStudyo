"""Restore the exact previously evidenced K4 native 4K studio candidate.
Development tool only; the restored application requires no Python.
"""
import base64, gzip, hashlib, io, json, re, zipfile
from pathlib import Path
R = Path(__file__).resolve().parent
def sha(b): return hashlib.sha256(b).hexdigest()
def require(ok, why):
    if not ok: raise ValueError(why)
def collect(folder, count):
    return b"".join((folder / (f"{i:02d}.b64")).read_bytes().strip() for i in range(count))
old = gzip.decompress(base64.b64decode(collect(R.parent / "k4-final-acceptance" / "parts", 17), validate=True))
require(sha(old) == "15275be1ab855fd477f48eabb47578ecb6e71af435541c724e6cadab415dfcad", "historical candidate hash")
encoded = collect(R / "parts", 24)
require(sha(encoded) == "d6c8adca15059dc886b27ff1ea7de22c9b1fd22d71b8453b5101bb4ffd3e4840", "transport hash")
bundle = base64.b64decode(encoded, validate=True)
require(len(bundle) == 9333899 and sha(bundle) == "b5cf22613f59247c7e95aae51ef8c131672f86068d9d0fb0442f065b45f55bf6", "bundle hash")
order = {"motor": ["motor", "motor-detail", "abb"], "trafo": ["trafo", "trafo-detail"], "zigzag": ["zigzag"]}
allowed = {"kanit/q2-studio/"+k+".jpg" for keys in order.values() for k in keys} | {"kanit/q2-studio/render_studio.py","kanit/render_k4.py","kanit/montaj-kesitleri/render_detail.py","kanit/q2-studio/Q1-Q4.json","kanit/q2-studio/browser.json"}
with zipfile.ZipFile(io.BytesIO(bundle)) as z:
    require(len(z.namelist()) == 11 and set(z.namelist()) == allowed and z.testzip() is None, "bundle entries or CRC")
    files = {n: z.read(n) for n in z.namelist()}
raw = old.decode("utf-8")
start = raw.index("const pages={") + len("const pages=")
pages, end = json.JSONDecoder().raw_decode(raw[start:])
for key, names in order.items():
    tags = list(re.finditer(r'<img\b[^>]+>', pages[key]))
    require(len(tags)==len(names), key+" image count")
    before=pages[key]
    for m, name in reversed(list(zip(tags,names))):
        tag=m.group()
        d=re.search(r'data:image/[^;]+;base64,([A-Za-z0-9+/=]+)', tag)
        require(d is not None, name+" image")
        b=files["kanit/q2-studio/"+name+".jpg"]
        newtag=tag[:d.start()]+"data:image/jpeg;base64,"+base64.b64encode(b).decode()+tag[d.end():]
        newtag=re.sub(r'width="\d+" height="\d+"','width="3840" height="2496"',newtag)
        pages[key]=pages[key][:m.start()]+newtag+pages[key][m.end():]
    require(re.sub(r'<img\b[^>]+>','<IMAGE>',before)==re.sub(r'<img\b[^>]+>','<IMAGE>',pages[key]),key+" nonimage preservation")
new=(raw[:start]+json.dumps(pages,ensure_ascii=False).replace('<','\\u003c')+raw[start+end:]).encode("utf-8")
require(len(new)==14866819 and sha(new)=="c369eef4b31d40955e51bcbea7e5cbeb6794ff2fa15729096bfbfbed80d74637","exact 4K HTML")
launcher=(R/"BASLAT.bat").read_bytes()
require(sha(launcher)=="696f4b7159664b082dcad93141c04c2fb56a0f1fbf9eba32cd3b4594b3dc90a4","launcher hash")
P=R/"product"
require(not P.exists(),"product already exists; move it aside to avoid overwrites")
P.mkdir()
for name,b in {**files,"index.html":new,"BASLAT.bat":launcher}.items():
    target=P/name
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_bytes(b)
print("Exact native 4K candidate restored:",sha(new))
