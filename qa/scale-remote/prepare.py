import sys, os, pathlib, subprocess, hashlib, json, zipfile, urllib.request, io, re, platform, traceback
HERE=pathlib.Path(__file__).resolve().parent
OUT=HERE/"evidence"
OUT.mkdir(exist_ok=True)
TREE="f6056a4f186b40e4aa269900271087cfb040f672"
MANIFEST="22acbad50863d82cf04621fe00eaabf53eba821fe7841aba8be2870c7bfeb514"
ROOT=pathlib.Path(os.environ["RUNNER_TEMP"])/"SCALE R12 # Test"
def sha(b): return hashlib.sha256(b).hexdigest()
def dump(name,obj):
    (OUT/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding="utf-8")
def prepare():
    actual=subprocess.check_output(["git","rev-parse",os.environ["GITHUB_SHA"]+":qa/scale-remote/candidate"],text=True).strip()
    assert actual==TREE,actual
    raw=subprocess.check_output(["git","ls-tree","--full-tree","-r","-z",TREE])
    items=[]
    for row in raw.split(b"\0"):
        if not row: continue
        meta,name=row.split(b"\t",1)
        mode,kind,blob=meta.decode().split()
        name=name.decode("utf-8")
        assert mode=="100644" and kind=="blob"
        assert not pathlib.PurePosixPath(name).is_absolute() and ".." not in pathlib.PurePosixPath(name).parts
        items.append((name,blob))
    assert len(items)==765
    assert sha("\n".join(n+" "+b for n,b in sorted(items)).encode())==MANIFEST
    ROOT.mkdir(parents=True,exist_ok=False)
    manifest=[]
    with subprocess.Popen(["git","cat-file","--batch"],stdin=subprocess.PIPE,stdout=subprocess.PIPE) as git:
        for name,blob in items:
            git.stdin.write((blob+"\n").encode());git.stdin.flush()
            info=git.stdout.readline().decode().strip().split()
            assert info[:2]==[blob,"blob"],info
            data=git.stdout.read(int(info[2]));assert git.stdout.read(1)==b"\n"
            assert hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()==blob
            p=ROOT/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
            assert sha(p.read_bytes())==sha(data)
            manifest.append({"path":name,"git_blob":blob,"bytes":len(data),"sha256":sha(data)})
        git.stdin.close()
        assert git.wait()==0
    assert sum(x["bytes"] for x in manifest)==108721650
    dump("input.json",{"commit":os.environ["GITHUB_SHA"],"tree":TREE,"git_manifest_sha256":MANIFEST,"files":len(manifest),"bytes":sum(x["bytes"] for x in manifest),"os":platform.platform(),"source_zip_sha256":"763c22e8c8b10aaa5a874017bed32a66d5b762e2546226c32ec894a3c1be8317","scope":"765 byte-exact runtime and documentation files; 13 historical evidence/test/note files remain in original 778-file local archive"})
    dump("input-manifest.json",manifest)
    print("EXACT_SOURCE_PASS",TREE,len(manifest),flush=True)

def final_runtime():
    import base64,zlib
    payload=zlib.decompress(base64.b64decode((HERE/"final-runtime-delta.b64").read_bytes(),validate=True))
    assert sha(payload)=="54876a870ff86edcc1c0bc250ce1829eba85a912b3d773da83e786ac0a0e8d02"
    delta=json.loads(payload)
    allowed={"dist/digital-twin.js","dist/index.html","dist/instrument-ui.js","dist/physical-metadata.js","dist/assets/cad/8540300000/cad-acquisition.json","dist/assets/cad/8540300000/cad-geometry-evidence.json"}
    assert set(delta)==allowed
    for name,entry in delta.items():
        p=ROOT/name
        if "ops" in entry:
            before=p.read_bytes();assert sha(before)==entry["before"],name
            lines=before.decode("utf-8").splitlines(keepends=True)
            for start,count,insert in reversed(entry["ops"]):lines[start:start+count]=[insert]
            data="".join(lines).encode("utf-8")
        else:
            assert not p.exists();data=entry["text"].encode("utf-8")
        assert sha(data)==entry["sha256"],name
        p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
    raw_dir=ROOT/"dist/assets/cad/8540300000"
    for name,url,size,digest in [
      ("8540300000_DXF.zip","https://assets.dam.weidmueller.com/assets/api/459730ab-d1bc-4cce-b818-8a7e1c0152e8/original/8540300000_DXF.zip",70081,"319047c3c69af2df3f033534db2fbafc195cdab5966319fb9f0ac067b8f03c03"),
      ("8540300000.stp","https://assets.dam.weidmueller.com/assets/api/b42b1545-f126-4e60-a40e-d3beaef2f6e5/original/8540300000.stp",3701014,"ccc071c3ada21ec698ae07715ebc143c942b6e449da32d806423a6035f98bd20")]:
        req=urllib.request.Request(url,headers={"User-Agent":"DTS-SCALE-01 engineering verification","Accept":"*/*"})
        with urllib.request.urlopen(req,timeout=90) as res:data=res.read(size+1)
        assert len(data)==size and sha(data)==digest,name
        (raw_dir/name).write_bytes(data)
    rows=[]
    for p in ROOT.rglob("*"):
        if not p.is_file():continue
        data=p.read_bytes()
        rows.append({"path":p.relative_to(ROOT).as_posix(),"bytes":len(data),"sha256":sha(data),"git_blob":hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()})
    rows.sort(key=lambda x:x["path"])
    digest=sha("\n".join(x["path"]+" "+x["git_blob"] for x in rows).encode())
    assert len(rows)==769 and sum(x["bytes"] for x in rows)==112527198 and digest=="151e03f74cade2668692f9c8c4511d87f8a27dc36829b20c86dba1f0717d2a53",(len(rows),digest)
    dump("final-runtime-manifest.json",rows)
    dump("final-runtime.json",{"source_zip_sha256":"f94562e1ffc4bbe483f42da22598671789a8e40b6b546bfff46b85d2c16c8d62","manifest_sha256":digest,"files":len(rows),"bytes":sum(x["bytes"] for x in rows),"commit":os.environ["GITHUB_SHA"],"scope":"All 769 runtime/documentation files match the 785-file CAD-Olcu distribution; 16 historical notes/tests/evidence files stay in original delivery ZIP."})
    print("FINAL_RUNTIME_EXACT_PASS",len(rows),digest,flush=True)

def repair_step_download():
    # Preserve the original STEP and make a lossless ZIP for Edge's file:// download.
    raw_dir=ROOT/"dist/assets/cad/8540300000"
    src=raw_dir/"8540300000.stp"
    zpath=raw_dir/"8540300000_STEP.zip"
    raw=src.read_bytes()
    assert sha(raw)=="ccc071c3ada21ec698ae07715ebc143c942b6e449da32d806423a6035f98bd20"
    zi=zipfile.ZipInfo(src.name,(1980,1,1,0,0,0))
    zi.create_system=0;zi.external_attr=0x20;zi.compress_type=zipfile.ZIP_STORED
    with zipfile.ZipFile(zpath,"w") as z:z.writestr(zi,raw)
    with zipfile.ZipFile(zpath) as z:assert z.testzip() is None and z.namelist()==[src.name] and z.read(src.name)==raw
    m={"path":"assets/cad/8540300000/"+zpath.name,"sha256":sha(zpath.read_bytes()),"bytes":zpath.stat().st_size,"member":src.name,"memberSha256":sha(raw),"memberBytes":len(raw),"method":"lossless-zip-stored; original manufacturer STEP unchanged; offline download"}
    assert m["sha256"]=="8cdf6d635d1997588a8c6bac27eeb4b555fd35d3262c551b652a3bb2581e5469"
    p=ROOT/"dist/physical-metadata.js"
    s=p.read_bytes().decode("utf-8")
    match=re.search(r'(rawCadEvidence:Object\.freeze\()(\{[^\n]+\})(\),)',s)
    assert match
    r=json.loads(match.group(2));assert r["article"]=="8540300000"
    r["stepDownloadArchive"]=m
    s=s[:match.start(2)]+json.dumps(r,ensure_ascii=False,separators=(",",":"))+s[match.end(2):]
    p.write_bytes(s.encode("utf-8"))
    assert sha(p.read_bytes())=="ec0a721eb37782e3684cc958231c4378dab0eee10625db9ea0c2c323bc8a7f35"
    g=raw_dir/"cad-geometry-evidence.json"
    geo=json.loads(g.read_bytes());assert geo["record"]["files"]==r["files"]
    geo["record"]=r;g.write_bytes((json.dumps(geo,ensure_ascii=False,indent=2)+"\n").encode("utf-8"))
    assert sha(g.read_bytes())=="197108cbee34af65fe1241473dc56051d1071f1130eef4684fb3bfe4a0334b08"
    p=ROOT/"dist/instrument-ui.js"
    s=p.read_bytes().decode("utf-8")
    old="<a href=\"${esc(r.files[1].path)}\" download>Özgün STEP</a> · <a href=\"${esc(r.files[0].path)}\" download>Özgün DXF (6 görünüm)</a>"
    new="<a href=\"${esc(r.stepDownloadArchive.path)}\" download>Özgün STEP indir (ZIP)</a> · <a href=\"${esc(r.files[0].path)}\" download>Özgün DXF (6 görünüm)</a> · <a href=\"${esc(r.files[1].path)}\" target=\"_blank\" rel=\"noopener\">STEP kaynak dosyasını görüntüle</a>"
    assert s.count(old)==1
    p.write_bytes(s.replace(old,new).encode("utf-8"))
    assert sha(p.read_bytes())=="633748bb57e908861e1f16e8a8e5bf4f1f7223a7d114139b30326a80dcb42a80"
    p=ROOT/"dist/index.html"
    s=p.read_bytes().decode("utf-8")
    for n in ["physical-metadata","instrument-ui"]:
        v=sha((ROOT/"dist"/(n+".js")).read_bytes())[:12]
        s,count=re.subn(r'('+n+r'\.js\?rev=[^"\n]+?-scale-r12-integration-)[0-9a-f]{12}',lambda m:m[1]+v,s)
        assert count==1
    p.write_bytes(s.encode("utf-8"))
    assert sha(p.read_bytes())=="a0053e0803bfaaba5975a9f0320f03501f8e5dae31950aa1d995b3e4afafe1e6"
    rows=[]
    for p in ROOT.rglob("*"):
        if not p.is_file():continue
        data=p.read_bytes();rows.append({"path":p.relative_to(ROOT).as_posix(),"bytes":len(data),"sha256":sha(data),"git_blob":hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()})
    rows.sort(key=lambda x:x["path"])
    digest=sha("\n".join(x["path"]+" "+x["git_blob"] for x in rows).encode())
    assert len(rows)==770 and sum(x["bytes"] for x in rows)==116229305 and digest=="a6177453d5ad03ef60ba063564dafaeca098b44d93d740f33a7d38cb0123eacf",(len(rows),digest)
    dump("repaired-runtime-manifest.json",rows)
    dump("repaired-runtime.json",{"original_source_zip_sha256":"f94562e1ffc4bbe483f42da22598671789a8e40b6b546bfff46b85d2c16c8d62","manifest_sha256":digest,"files":len(rows),"bytes":sum(x["bytes"] for x in rows),"commit":os.environ["GITHUB_SHA"],"scope":"770 runtime/documentation files after STEP download repair; original CAD bytes preserved"})
    print("REPAIRED_RUNTIME_EXACT_PASS",len(rows),digest,flush=True)

if __name__=="__main__":
    prepare()
    final_runtime()
    repair_step_download()
