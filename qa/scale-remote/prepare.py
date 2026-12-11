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
def dxf_inventory(data):
    results=[]
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        assert z.testzip() is None
        for x in z.infolist():
            if not x.filename.lower().endswith(".dxf"): continue
            b=z.read(x);lines=b.decode("latin1").splitlines()
            pairs=[(lines[i].strip(),lines[i+1].strip()) for i in range(0,len(lines)-1,2)]
            circles=[];texts=[];units=[]
            entity=None;d={}
            def end():
                if entity=="CIRCLE":
                    circles.append({k:d[k] for k in ("10","20","30","40","8") if k in d})
                if entity in ("TEXT","MTEXT","ATTRIB") and "1" in d:
                    texts.append({k:d[k] for k in ("1","10","20","30","8") if k in d})
            for i,(code,val) in enumerate(pairs):
                if code=="0":
                    end();entity=val;d={}
                else:d[code]=val
                if code=="9" and val=="$INSUNITS" and i+1<len(pairs):units.append(pairs[i+1])
            end()
            assert b"SECTION" in b and b"EOF" in b
            results.append({"name":x.filename,"bytes":len(b),"sha256":sha(b),"units_raw":units,"circles_raw":circles,"texts_raw":texts})
    assert results,"no DXF members"
    return results
def cad():
    directory=OUT/"cad";directory.mkdir(exist_ok=True)
    sources=[
      ("8540300000_DXF.zip","https://assets.dam.weidmueller.com/assets/api/459730ab-d1bc-4cce-b818-8a7e1c0152e8/original/8540300000_DXF.zip","dxf"),
      ("8540300000.stp","https://assets.dam.weidmueller.com/assets/api/b42b1545-f126-4e60-a40e-d3beaef2f6e5/original/8540300000.stp","step")]
    evidence=[]
    for filename,url,kind in sources:
        record={"article":"8540300000","manufacturer":"Weidmuller","source_page":"https://eshop.weidmueller.com/en/waz5-vcc-0-10v4-20ma/p/8540300000/downloads","url":url,"file":filename,"coordinate_credit":0,"status":"FAIL"}
        try:
            req=urllib.request.Request(url,headers={"User-Agent":"DTS-SCALE-01 engineering verification","Accept":"*/*"})
            with urllib.request.urlopen(req,timeout=45) as res:
                record["http_status"]=res.status
                record["final_url"]=res.geturl()
                record["content_type"]=res.headers.get("Content-Type")
                assert res.status==200
                data=res.read(32*1024*1024+1)
                assert 0<len(data)<=32*1024*1024
            record.update(bytes=len(data),sha256=sha(data))
            if kind=="dxf":
                record["inventory"]=dxf_inventory(data)
            else:
                assert data.lstrip().startswith(b"ISO-10303-21;") and b"END-ISO-10303-21;" in data
                record["cartesian_points"]=len(re.findall(rb"CARTESIAN_POINT\s*\(",data,re.I))
                assert record["cartesian_points"]>0
                record["length_units_mm_explicit"]=bool(re.search(rb"SI_UNIT\s*\(\s*\.MILLI\.\s*,\s*\.METRE\.",data,re.I))
            (directory/filename).write_bytes(data)
            record["status"]="RAW_CAD_ACQUIRED"
        except Exception as e:record["error"]=repr(e)
        evidence.append(record)
        dump("cad-acquisition.json",evidence)
        print(filename,record["status"],record.get("bytes"),record.get("error",""),flush=True)
    # No coordinate is credited until the exact orientation and terminal identity are independently established.
    dump("cad-acquisition.json",evidence)
    return 0 if all(x["status"]=="RAW_CAD_ACQUIRED" for x in evidence) else 2
if __name__=="__main__":
    if sys.argv[1]=="prepare":prepare()
    elif sys.argv[1]=="cad":sys.exit(cad())
    else:raise ValueError("mode")
