"""Windows Edge runtime acceptance for the frozen SEN product. Not a visual-quality verdict.
Run only on an authorized Windows runner with Microsoft Edge and Playwright installed.
Exit 0 = scoped runtime gate passed; exit 1 = failed; exit 2 = blocked/unavailable.
Does not change the supplied archive, repository, browser policy or application code.
"""
from __future__ import annotations
import argparse, hashlib, json, os, platform, sys, tempfile, zipfile
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath
from urllib.parse import urlparse

ORIGINAL_ZIP_SHA = '3e53cf824896f519912f033c20050dcfd83d66839380405c8394d913f9a82f1c'
PIN_TREE = 'b401414b034498fc1ff986d6b22621ed050e07ca'
PIN_DIST = '23cb98dc73bc187697e080b844a09b05d5ea68f8'
PAGES = 57
VIEW = {'width': 1440, 'height': 900}
BLOCK_MARKERS = ('err_blocked_by_administrator', 'err_access_denied', 'blocked by your administrator')


def sha(p):
    h = hashlib.sha256()
    with p.open('rb') as f:
        for block in iter(lambda: f.read(1024*1024), b''):
            h.update(block)
    return h.hexdigest()


def git_hash(kind, data):
    return hashlib.sha1(kind.encode('ascii') + b' ' + str(len(data)).encode('ascii') + b'\0' + data).hexdigest()

def git_tree(root):
    entries = []
    for p in root.iterdir():
        if p.is_symlink():
            raise ValueError('Unexpected symlink')
        if p.is_dir():
            mode, digest, sort_key = '40000', git_tree(p), p.name + '/'
        else:
            mode, digest, sort_key = '100644', git_hash('blob', p.read_bytes()), p.name
        entries.append((sort_key.encode('utf-8'), (mode + ' ' + p.name).encode('utf-8') + b'\0' + bytes.fromhex(digest)))
    return git_hash('tree', b''.join(e[1] for e in sorted(entries)))

def safe_extract(z, root):
    seen=set()
    for info in z.infolist():
        name=info.filename
        parts=PurePosixPath(name).parts
        if (not parts or name.startswith('/') or '\\' in name or '..' in parts
                or any(':' in p for p in parts) or (info.external_attr >> 16) & 0o170000 == 0o120000):
            raise ValueError('Unsafe ZIP path: '+name)
        key=name.rstrip('/').casefold()
        if key in seen:
            raise ValueError('Duplicate Windows path: '+name)
        seen.add(key)
    z.extractall(root)


def run(args):
    out=args.out.resolve(); out.mkdir(parents=True, exist_ok=True)
    ev={'schema':1,'utc':datetime.now(timezone.utc).isoformat(),'platform':platform.platform(),
        'zip_name':args.zip.name,'zip_bytes':args.zip.stat().st_size,'zip_sha256':sha(args.zip),
        'status':'NOT_RUN','browser':None,'pages':[],'navigation':[],'playback':[],
        'cgi_Q1_Q4':'REVIEW_REQUIRED — screenshots are evidence only',
        'Native62_exact':'OPEN — runtime tests do not establish source provenance',
        'windows_bat':'NOT_RUN — HTML launcher is tested; shell association is separate'}
    def finish(code):
        ev['screenshots']=[{'path':p.relative_to(out).as_posix(),'sha256':sha(p),'bytes':p.stat().st_size} for p in sorted(out.glob('screenshots/*.png'))]
        (out/'acceptance.json').write_text(json.dumps(ev,ensure_ascii=False,indent=2),encoding='utf-8')
        for kind in ('pages','navigation','playback'):
            print(kind, json.dumps({'total':len(ev[kind]),'pass':sum(r.get('status')=='PASS' for r in ev[kind]),'nonpass':[r for r in ev[kind] if r.get('status')!='PASS']},ensure_ascii=True))
        print(json.dumps({k:ev.get(k) for k in ['status','zip_sha256','candidate_tree','dist_tree','browser','cgi_Q1_Q4','Native62_exact','exception']},ensure_ascii=True))
        return code
    if os.name!='nt':
        ev['status']='BLOCKED_NON_WINDOWS'; return finish(2)
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        ev['status']='BLOCKED_PLAYWRIGHT_UNAVAILABLE'; return finish(2)
    images=out/'screenshots'; images.mkdir(exist_ok=True)
    try:
        with tempfile.TemporaryDirectory(prefix='SEN-final-') as temp:
            root=Path(temp)
            with zipfile.ZipFile(args.zip) as z:
                if z.testzip() is not None: raise RuntimeError('ZIP CRC failed')
                safe_extract(z,root)
            dist=root/'dist'; pages=sorted(dist.glob('sensor-lab*.html'))
            ev['original_zip_pin']=ORIGINAL_ZIP_SHA
            ev['candidate_tree']=git_tree(root)
            ev['dist_tree']=git_tree(dist)
            if ev['candidate_tree']!=PIN_TREE or ev['dist_tree']!=PIN_DIST:
                ev['status']='WRONG_CANDIDATE'; return finish(1)
            if len(pages)!=PAGES or sum(p.is_file() for p in dist.rglob('*'))!=807:
                raise RuntimeError('Frozen application inventory mismatch')
            with sync_playwright() as pw:
                # Use normal Edge channel and security defaults; do not retry through a policy block.
                browser=pw.chromium.launch(channel='msedge',headless=True)
                ev['browser']={'channel':'msedge','version':browser.version,'viewport':VIEW,'offline':True}
                ctx=browser.new_context(viewport=VIEW,offline=True,device_scale_factor=1)
                blocked=False
                def open_page(target):
                    p=ctx.new_page(); row={'page':target.relative_to(root).as_posix(),'errors':[], 'request_failed':[], 'console_errors':[], 'external_requests':[]}
                    p.on('pageerror',lambda e:row['errors'].append(str(e)))
                    p.on('requestfailed',lambda r:row['request_failed'].append({'url':r.url,'failure':r.failure}))
                    p.on('console',lambda m:row['console_errors'].append(m.text) if m.type=='error' else None)
                    p.on('request',lambda r:row['external_requests'].append(r.url) if urlparse(r.url).scheme in ('http','https') else None)
                    try:
                        p.goto(target.as_uri(),wait_until='load',timeout=15000)
                        p.locator('body').wait_for(state='visible',timeout=5000)
                        p.wait_for_timeout(350)
                        row.update(p.evaluate('''()=>({title:document.title,bodyText:document.body.innerText.trim().length,controls:document.querySelectorAll('button,input,select').length,links:document.querySelectorAll('a[href]').length,svg:document.querySelectorAll('svg').length,canvas:document.querySelectorAll('canvas').length,brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.getAttribute('src')),viewport:{w:innerWidth,h:innerHeight},location:location.href})'''))
                        if row['bodyText']==0 or row['brokenImages'] or row['errors'] or row['request_failed'] or row['console_errors'] or row['external_requests']:
                            row['status']='FAIL'
                        else: row['status']='PASS'
                        p.screenshot(path=str(images/(target.stem+'.png')),animations='allow',full_page=True,timeout=15000)
                        if row['errors'] or row['request_failed'] or row['console_errors'] or row['external_requests']: row['status']='FAIL'
                    except Exception as e:
                        row['exception']=str(e); row['status']='FAIL'
                    combined=json.dumps(row,ensure_ascii=False).lower()
                    if any(m in combined for m in BLOCK_MARKERS): row['status']='BLOCKED_POLICY'
                    return p,row
                for target in [root/'SEN-BASLAT.html',*pages]:
                    p,row=open_page(target); ev['pages'].append(row); p.close()
                    if row['status']=='BLOCKED_POLICY': blocked=True; break
                if blocked:
                    ev['status']='BLOCKED_POLICY'; ctx.close(); browser.close(); return finish(2)
                # Real clicks from the unchanged launcher, not direct URL substitutions.
                for href in ['dist/sensor-lab-hub-sen12c.html','dist/sensor-lab-edu-center.html','dist/sensor-lab-student-sen12c.html']:
                    p,row=open_page(root/'SEN-BASLAT.html'); nav={'target':href}
                    try:
                        link=p.locator('a[href="'+href+'"]'); link.click(timeout=5000)
                        p.wait_for_url((root/href).as_uri(),timeout=10000)
                        p.locator('body').wait_for(state='visible'); nav['actual']=p.url
                        if row['errors'] or row['request_failed'] or row['console_errors'] or row['external_requests']:
                            raise RuntimeError('Navigation errors: '+json.dumps(row,ensure_ascii=False))
                        nav['status']='PASS'
                    except Exception as e: nav.update(status='FAIL',exception=str(e))
                    ev['navigation'].append(nav); p.close()
                for revision,reset_id in [(15,'reset'),(19,'reset'),(23,'restart')]:
                    p,row=open_page(dist/f'sensor-lab-sen14r{revision}.html')
                    record={'revision':revision,'checks':[]}
                    try:
                        if row['status']!='PASS': raise RuntimeError('Page not accepted')
                        play=p.locator('#play'); reset=p.locator('#'+reset_id); time=p.locator('#time')
                        def value(): return float(time.input_value())
                        def seek_end(): time.focus(); time.press('End')
                        def advance():
                            play.click(); p.wait_for_function("+document.getElementById('time').value>0 && +document.getElementById('time').value<80",timeout=4000)
                        seek_end(); advance(); record['checks'].append('replay from end')
                        reset.click(); p.wait_for_timeout(400)
                        if value()!=0 or 'Oynat' not in play.inner_text(): raise RuntimeError('reset did not pause at zero')
                        record['checks'].append('reset pauses at zero')
                        play.click(); play.click(); play.click(); p.wait_for_function("+document.getElementById('time').value>0",timeout=4000); play.click()
                        paused=value(); p.wait_for_timeout(400)
                        if abs(value()-paused)>1e-9: raise RuntimeError('playhead advanced while paused')
                        record['checks'].append('rapid toggle and real pause')
                        if row['errors'] or row['request_failed'] or row['console_errors'] or row['external_requests']: raise RuntimeError('Runtime errors during interaction')
                        p.screenshot(path=str(images/f'playback-r{revision}.png')); record['status']='PASS'
                    except Exception as e: record.update(status='FAIL',exception=str(e))
                    ev['playback'].append(record); p.close()
                ctx.close(); browser.close()
        all_rows=ev['pages']+ev['navigation']+ev['playback']
        ok=len(ev['pages'])==58 and len(ev['navigation'])==3 and len(ev['playback'])==3 and all(r['status']=='PASS' for r in all_rows)
        ev['status']='RUNTIME_PASS' if ok else 'RUNTIME_FAIL'; return finish(0 if ok else 1)
    except Exception as e:
        ev['exception']=str(e); ev['status']='BLOCKED_OR_ERROR'; return finish(2)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--zip',type=Path,required=True)
    parser.add_argument('--out',type=Path,required=True)
    sys.exit(run(parser.parse_args()))
