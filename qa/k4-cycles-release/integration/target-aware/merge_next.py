#!/usr/bin/env python3
"""Developer-only strict K4 overlay for the exact SEN/ANA 1002-file candidate.
No Git ref writes, network, CI, installations, or modification of input archives.
"""
from pathlib import Path, PurePosixPath
import argparse, hashlib, json, re, zipfile, os, tempfile
from html.parser import HTMLParser
from collections import Counter
ROOT=Path(__file__).resolve().parent
SOURCES=ROOT/'sources'
TARGET_SHA='82148af09b5103c4bf668e01e47c6074a869d6b5f016f1918cde9436f876b754'
TARGET_INDEX='a8b6734c3581d42ef129e80a52e709979f203efe'
TARGET_HUB='8b7f57b8625f0f78bdf071ed6bedbfc00dafc24a'
PFX='Devre_Tasarim_Studyosu/'
LAB='dist/lab-k4/index.html'
INDEX='dist/index.html'
STUDIO='dist/studio.js'
ORIGINAL={
 'BASLAT.bat':'40fe8da066cbc50a4c20ec4268384cb0d11c1f22',
 'dist/project-store.js':'23e47b061a6ecaef95a9b08700afffd3797acf83',
 STUDIO:'54cf6c1ef64c525517e47e92d2ee327bb91be003',
 'dist/tutorial-labs.js':'4c60375505c2b451f1800d17633eaa1be00d00bb'}
UPDATED={
 'BASLAT.bat':'6c519091e35dd135046546ade417408ea2d9562e',
 'dist/project-store.js':'3a9360bd5148313caaad471a5bae4887d4bbc263',
 STUDIO:'781059b88ee924698ef13f2f53bda4a5d09acdad',
 'dist/tutorial-labs.js':'f170e98ec0ffb16ba044b7172d97d2df0d25cac7',
 INDEX:'4d9739f35658099f8c4747a42580fc07683b7de6',
 LAB:'3263baceaf6af3d275935c862e7bf8a15a44622d'}
ANA_STUDIO='aec717a602747d57316390dfea96418238758e30'
def sha(b):return hashlib.sha256(b).hexdigest()
def blob(b):return hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()
def require(test,message):
 if not test:raise ValueError(message)
def source(p):
 b=(SOURCES/p).read_bytes();require(blob(b)==UPDATED[p],f'Corrupt recovery source: {p}');return b
def once(s,a,b):
 require(s.count(a)==1,'Missing/duplicate anchor: '+a[:100]);return s.replace(a,b,1)
class Routes(HTMLParser):
 def __init__(self,s):
  super().__init__();self.links=Counter();self.ids=Counter();self.modes=[];self.feed(s)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='a' and a.get('href'):self.links[a['href']]+=1
  if a.get('id'):self.ids[a['id']]+=1
  if a.get('data-new-mode'):self.modes.append(a['data-new-mode'])
def section(s,id):
 pattern=r'<section\b[^>]*\bid="'+re.escape(id)+r'"[^>]*>'
 starts=list(re.finditer(pattern,s));require(len(starts)==1,'Missing/duplicate section: '+id)
 start=starts[0];depth=1
 for m in re.finditer(r'</?section\b[^>]*>',s[start.end():]):
  depth+=-1 if m.group().startswith('</') else 1
  if not depth:return s[start.start():start.end()+m.end()],s[start.end():start.end()+m.start()]
 raise ValueError('Unclosed section: '+id)
def compose(index,studio):
 # Use the new target's own navigation markup; never transplant an old dashboard.
 h=index.decode('utf-8');old=Routes(h)
 require(old.modes[:4]==['control','building','panel','arduino'],'Four locked workshop cards changed')
 hub,_=section(h,'tutorialLabHub');require('data-lab-release="20261203-lab-visual07-release1"' in hub,'Unknown LAB release')
 require(all(hub.count('data-tutorial-lab-open="'+k+'"')==1 for k in ('motor','transformer')),'Missing/duplicate legacy LAB controls')
 require(Routes(hub).links['tutorial-labs-wiring.html']==1,'Missing/duplicate terminal route')
 entry=re.search(r'^[ \t]*<p id="labK4Entry">[^\n]+</p>',source(INDEX).decode(),re.M).group(0)
 if not old.ids['labK4Entry']:
  require(not old.links['lab-k4/index.html'],'Existing K4 route with unknown identity')
  line=re.search(r'^[ \t]*<p><a href="tutorial-labs-wiring\.html"[^\n]+</p>',hub,re.M)
  require(line is not None,'Terminal route layout changed; review required')
  sep='\r\n' if '\r\n' in h else '\n'
  h=once(h,line.group(),line.group()+sep+entry)
 else:require(old.ids['labK4Entry']==1 and old.links['lab-k4/index.html']==1 and entry.strip() in h,'Existing K4 route differs')
 # Cache revision: preserve entire existing token, add our marker once only.
 for name in ['studio.js','tutorial-labs.js','project-store.js']:
  matches=list(re.finditer(r'(src="'+re.escape(name)+r'\?rev=)([^"\r\n]+)(")',h))
  require(len(matches)==1,'Missing/duplicate loader: '+name)
  m=matches[0];marker='-ana-r60-permission1' if name=='project-store.js' else '-k4-target-nav1'
  if marker not in m[2]:h=h[:m.start(2)]+m[2]+marker+h[m.end(2):]
 after=Routes(h);require(after.modes==old.modes,'Workshop modes changed');require(all(after.links[k]>=v for k,v in old.links.items()),'Lost existing dashboard route')
 hub,_=section(h,'tutorialLabHub');panel,_=section(h,'tutorialLabPanel');_,shell=section(h,'tutorialDashboard')
 require(not re.search(r'<script\b',shell,re.I),'Tutorial shell contains executable script; review required')
 routes=dict(Routes(hub).links);require(all(re.fullmatch(r'[A-Za-z0-9_./?#=&%+-]+',k) for k in routes),'Unrecognized route syntax; review required')
 # Accept only byte-identical known studio sources. Unknown new work is never overwritten.
 require(blob(studio) in (ORIGINAL[STUDIO],UPDATED[STUDIO],ANA_STUDIO),'Unknown shared studio source; manual three-way reconciliation required')
 s=source(STUDIO).decode()
 marker="    const complete=hub&&count(hub,'#labReleaseStatus')===1"
 s=once(s,marker,"    const requiredLinks="+json.dumps(routes,ensure_ascii=False,separators=(',',':'))+";\n    const actualLinks=scope=>{const links=new Map();for(const a of scope?.querySelectorAll('a[href]')||[]){const href=a.getAttribute('href');links.set(href,(links.get(href)||0)+1);}return links;};\n    const currentLinks=actualLinks(hub);\n    const routesComplete=Object.entries(requiredLinks).every(([href,n])=>currentLinks.get(href)===n);\n    const complete=hub&&routesComplete&&count(hub,'#labReleaseStatus')===1")
 s=once(s,'    if(complete&&panel)return true;','    if(complete&&panel)return true;\n    // Unknown dynamically added routes must not be silently destroyed.\n    if(hub&&!complete&&[...currentLinks].some(([href,n])=>!Object.hasOwn(requiredLinks,href)||n>requiredLinks[href]))return false;')
 m=list(re.finditer(r'^    holder\.innerHTML=.*;$',s,re.M));require(len(m)==1,'Recovery template changed')
 s=once(s,m[0].group(), '    holder.innerHTML='+json.dumps(hub+panel,ensure_ascii=False)+';')
 m=list(re.finditer(r'^      section\.innerHTML=.*;$',s,re.M));require(len(m)==1,'Recovery shell changed')
 s=once(s,m[0].group(),'      section.innerHTML='+json.dumps(shell,ensure_ascii=False)+';')
 anchor="(projects?.parentNode||content)?.insertBefore(section,projects||null);"
 s=once(s,anchor,anchor+'\n      window.DTSTutorialLabs?.bind?.();')
 return h.encode(),s.encode()
def overlay(data):
 result=dict(data)
 for p in ORIGINAL:
  require(p in data,'Missing shared source: '+p)
  allowed={ORIGINAL[p],UPDATED[p]}
  if p==STUDIO:allowed.add(ANA_STUDIO)
  require(blob(data[p]) in allowed,'Unknown shared source; refuse overwrite: '+p)
  if p!=STUDIO:result[p]=source(p)
 require(INDEX in data,'Missing index')
 result[INDEX],result[STUDIO]=compose(data[INDEX],data[STUDIO])
 require(LAB not in data or data[LAB]==source(LAB),'Different existing K4 source')
 result[LAB]=source(LAB)
 require(set(data)<=set(result),'File loss')
 require(all(data[p]==result[p] for p in data if p not in {*ORIGINAL,INDEX,LAB}),'Unrelated source changed')
 return result
def read_target(path):
 require(path.stat().st_size==101860151,'Wrong target byte length')
 require(sha(path.read_bytes())==TARGET_SHA,'Wrong target SHA256')
 with zipfile.ZipFile(path) as z:
  names=z.namelist();require(len(names)==1002 and len(set(names))==1002 and z.testzip() is None,'Wrong target inventory or CRC')
  out={}
  for i in z.infolist():
   require(i.filename.startswith(PFX) and not i.is_dir() and not (i.external_attr>>16)&0o170000==0o120000,'Unsafe/noncanonical entry')
   name=i.filename[len(PFX):];require(name and not name.startswith('/') and '\\' not in name and '..' not in PurePosixPath(name).parts,'Unsafe path');out[name]=z.read(i)
 require(blob(out[INDEX])==TARGET_INDEX,'Wrong index identity');require(blob(out['dist/sensor-lab-hub-sen12c.html'])==TARGET_HUB,'Wrong SEN hub identity')
 return out
def main():
 ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('target',type=Path);ap.add_argument('output',type=Path);a=ap.parse_args()
 require(not a.output.exists(),'Output exists; refusing overwrite');data=read_target(a.target);result=overlay(data)
 a.output.parent.mkdir(parents=True,exist_ok=True)
 with tempfile.TemporaryDirectory(dir=a.output.parent) as t:
  q=Path(t)/'candidate.zip'
  with zipfile.ZipFile(q,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
   for p,b in sorted(result.items()):
    i=zipfile.ZipInfo(PFX+p,date_time=(1980,1,1,0,0,0));i.create_system=0;i.external_attr=0x20;i.compress_type=zipfile.ZIP_DEFLATED;z.writestr(i,b,compresslevel=6)
  with zipfile.ZipFile(q) as z:
   require(z.testzip() is None and len(z.namelist())==len(result),'Bad output CRC/inventory');require(all(z.read(PFX+p)==b for p,b in result.items()),'Bad output extraction')
  # No replacement of existing files, even if created during execution.
  os.link(q,a.output)
 print(json.dumps({'status':'ADAY; combined Windows/Edge and full regression NOT_RUN','files':len(result),'unchanged':sum(result[p]==b for p,b in data.items()),'changed':[p for p,b in data.items() if result[p]!=b],'added':sorted(set(result)-set(data)),'sha256':sha(a.output.read_bytes())},ensure_ascii=False,indent=2))
if __name__=='__main__':main()
