#!/usr/bin/env python3
"""Compare exact live main with the previously accepted R60 three-file overlay."""
import collections, hashlib, json, pathlib, re, subprocess, sys
ROOT=pathlib.Path.cwd()
OUT=pathlib.Path(sys.argv[1]).resolve()
OUT.mkdir(parents=True,exist_ok=True)
BASE=sys.argv[2]
COUNT=int(sys.argv[3])
REPAIR={
 'BASLAT.bat':('40fe8da066cbc50a4c20ec4268384cb0d11c1f22','6c519091e35dd135046546ade417408ea2d9562e','eb685044b420e65117f678ea3b1e708b27818c67fb7ac90ff9beeb2c10f0b70a'),
 'dist/project-store.js':('23e47b061a6ecaef95a9b08700afffd3797acf83','3a9360bd5148313caaad471a5bae4887d4bbc263','57830c7cfb9544d41900cd5364b131685cda77e917f44b8ea67cc2bebdcc1945'),
 'dist/studio.js':('54cf6c1ef64c525517e47e92d2ee327bb91be003','aec717a602747d57316390dfea96418238758e30','81578ef2cc6b30b9086ab8aac687d7b98694221053921f68919d7f81aa1cb4a2'),
}
def git(*args): return subprocess.check_output(['git',*args],cwd=ROOT)
def digest(data): return hashlib.sha256(data).hexdigest()
def put(name,obj): (OUT/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
def changed(): return set(git('diff','--name-only','-z','HEAD').decode().split('\0'))-{''}
def run(label,cmd):
 with (OUT/(label+'.stdout.log')).open('wb') as o,(OUT/(label+'.stderr.log')).open('wb') as e:
  p=subprocess.run(cmd,cwd=ROOT,stdout=o,stderr=e)
 print(label,'exit',p.returncode,flush=True)
 return p.returncode
def tests(label):
 code=run(label,['node','scripts/run-tests.cjs'])
 data=(ROOT/'build/tests.tap').read_bytes()
 (OUT/(label+'.tap')).write_bytes(data)
 txt=data.decode('utf8','replace')
 summary={}
 for key in ('tests','pass','fail','cancelled','skipped','todo'):
  vals=re.findall(r'^# '+key+r'\s+(\d+)\s*$',txt,re.M)
  if not vals: raise RuntimeError(label+': missing TAP summary '+key)
  summary[key]=int(vals[-1])
 if not summary['tests'] or summary['tests']!=sum(summary[k] for k in ('pass','fail','cancelled','skipped','todo')) or summary['cancelled'] or code not in (0,1) or bool(summary['fail'])!=bool(code):
  raise RuntimeError(label+': incomplete or inconsistent TAP')
 statuses=collections.Counter()
 for m in re.finditer(r'^[ \t]*(not ok|ok)\s+\d+\s+-\s+(.+)$',txt,re.M):
  status,name=m.groups()
  statuses[(status,name.strip())]+=1
 if not statuses: raise RuntimeError(label+': empty TAP identities')
 summary.update({'exit':code,'sha256':digest(data),'tap_status_rows':sum(statuses.values())})
 put(label+'-summary.json',summary)
 return summary,statuses
assert git('rev-parse','HEAD').decode().strip()==BASE,'wrong baseline'
assert not changed(),'dirty baseline'
proof={}
for path,(before,after,sha) in REPAIR.items():
 assert git('rev-parse',BASE+':'+path).decode().strip()==before,'base changed: '+path
 src='qa/ana-r60-remote/r60-source-repair/'+path
 assert git('rev-parse',BASE+':'+src).decode().strip()==after,'repair mismatch: '+path
 assert digest(git('cat-file','blob',after))==sha,'repair byte mismatch: '+path
 proof[path]={'original_blob':before,'accepted_blob':after,'accepted_sha256':sha}
put('three-way-proof.json',proof)
testfiles=sorted(p.name for p in (ROOT/'tests').glob('*.test.cjs'))
put('test-files.json',testfiles)
assert len(testfiles)==COUNT,'unexpected test inventory'
gates={}
for label,cmd in [('baseline-check',['node','scripts/check.cjs']),('baseline-lesson-gate',['node','scripts/lesson-acceptance-gate.cjs'])]:
 gates[label]=run(label,cmd)
b,bs=tests('baseline')
assert not changed(),'baseline tests modified tracked files'
for path,(_,blob,sha) in REPAIR.items():
 (ROOT/path).write_bytes(git('cat-file','blob',blob))
 assert digest((ROOT/path).read_bytes())==sha
assert changed()==set(REPAIR),'unexpected candidate diff'
for label,cmd in [('candidate-check',['node','scripts/check.cjs']),('candidate-lesson-gate',['node','scripts/lesson-acceptance-gate.cjs'])]:
 gates[label]=run(label,cmd)
n,ns=tests('candidate')
added=ns-bs
removed=bs-ns
report={'base':BASE,'changed_paths':sorted(changed()),'baseline':b,'candidate':n,'added_status_names':[{'status':k[0],'name':k[1],'count':v} for k,v in sorted(added.items())],'removed_status_names':[{'status':k[0],'name':k[1],'count':v} for k,v in sorted(removed.items())],'test_inventory':len(testfiles),'gates':gates,'native_windows':'prior isolated acceptance only','scope':'live published source only; unpublished LAB SEC SEN candidates not accepted'}
put('comparison.json',report)
assert b['tests']==n['tests'] and not added and not removed,'regression identities/statuses differ; review evidence'
assert all(v==0 for v in gates.values()),'check/gate failure'
assert changed()==set(REPAIR),'candidate tests changed other sources'
for path,(_,blob,sha) in REPAIR.items():
 assert digest((ROOT/path).read_bytes())==sha,'candidate changed during tests'
assert run('candidate-package',['python3','scripts/package.py','--output',str(OUT/'DTS-ANA-R60-Ortak-Entegrasyon-Adayi.zip')])==0
report['gate']='PASS';put('comparison.json',report)
print('Shared integration gate PASS; no shared files published',flush=True)
