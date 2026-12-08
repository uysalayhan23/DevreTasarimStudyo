#!/usr/bin/env python3
"""Offline verification of the exact physical sources, fixed chunk manifest and prior artifacts."""
import hashlib, json, pathlib, zipfile, io, sys
P=pathlib.Path(__file__).resolve().parent

def blob(b): return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def sha(b): return hashlib.sha256(b).hexdigest()
def main():
 m=json.loads((P/'chunk-manifest.json').read_text()); oldpath=P/'previous/DTS-SEN-R18-R6-Ortak-Kaynak-Delta.zip';old=oldpath.read_bytes()
 assert sha(old)=='cf86d2570c48272105c9dca7bcac5f03adaae9552b2d3e688b62f07f08725966'
 z=zipfile.ZipFile(io.BytesIO(old));assert z.testzip() is None
 prior=z.read('previous/DTS-SEN-R18-R6-Parcali-Ortak-Kaynak-Kaniti.zip');assert sha(prior)=='05790cf4bc81004be6fcabde3d93e9fa06645a85399e82621193c460fec2deba'
 pz=zipfile.ZipFile(io.BytesIO(prior));assert pz.testzip() is None
 assert (P/'chunk-manifest.json').read_bytes()==pz.read('chunk-manifest.json')
 rows=[];parts=retained=0
 for e in m['files']:
  b=(P/'scope'/e['path']).read_bytes();assert len(b)==e['bytes'] and blob(b)==e['blob']
  for c in e['chunks']:
   v=b[c['offset']:c['offset']+c['bytes']];assert len(v)==c['bytes'] and blob(v)==c['blob'];parts+=1
   for arc in (z,pz):
    n=f'{e["directory"]}/{c["offset"]:05d}.bin'
    if n in arc.namelist():assert v==arc.read(n);retained+=1
  rows.append({'path':e['path'],'bytes':len(b),'blob':blob(b),'sha256':sha(b)})
 assert parts==46 and retained==6
 deps=json.loads((P/'scope-proof.json').read_text());assert len(deps)==53
 for r in deps:
  b=(P/'scope'/r['path']).read_bytes();assert blob(b)==r['blob'] and sha(b)==r['sha256']
 print(json.dumps({'full_sources':rows,'chunks_pass':parts,'previous_chunks_byte_equal':retained,'scope_dependencies_verified':len(deps),'previous_archives_byte_equal':2},indent=2))
if __name__=='__main__':main()
