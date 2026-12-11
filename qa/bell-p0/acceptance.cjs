'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'bell-p0-evidence'),target=path.join(root,'dist','simulation.js');
fs.mkdirSync(out,{recursive:true});
const blob=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const original=fs.readFileSync(target),base='d2c41987b90d0be4a35af307e8b105d4af160cd1',candidate='5c8bb3b047b2bee6e5e185d73987003dbf8835a3';
const anchor="      const mainsPresent=project.components.some(c=>['supply-1p','supply-3p'].includes(c.typeId));",replacement="      // Relax the workspace-wide block only for proven separate wiring islands.\n      // All device terminals are conservatively treated as potentially joined,\n      // even when a switch is open. Do not change the electrical solver itself.\n      const mains=project.components.filter(c=>['supply-1p','supply-3p'].includes(c.typeId));\n      let mainsPresent=mains.length>0;\n      if(mainsPresent&&bellTrafo){\n        const graph=new Map(),componentKey=id=>JSON.stringify(['c',id]),\n          junctionKey=id=>JSON.stringify(['j',id]);\n        let certain=true;\n        const add=k=>{if(graph.has(k))certain=false;else graph.set(k,new Set())};\n        for(const c of project.components)add(componentKey(c.id));\n        for(const j of project.junctions||[])add(junctionKey(j.id));\n        const key=r=>r?.j?junctionKey(r.j):r?.c?componentKey(r.c):null;\n        const link=(a,b)=>{\n          if(!graph.has(a)||!graph.has(b)){certain=false;return}\n          graph.get(a).add(b);graph.get(b).add(a);\n        };\n        for(const w of project.wires)link(key(w.from),key(w.to));\n        for(const c of project.components)if(definition(byId,c)?.probeColor&&c.probeTarget){\n          const target=Leads.resolve(project,byId,c.probeTarget);\n          if(target)link(componentKey(c.id),key(target));\n        }\n        const reach=k=>{\n          const seen=new Set([k]),pending=[k];\n          for(let i=0;i<pending.length;i++)for(const next of graph.get(pending[i])||[])\n            if(!seen.has(next)){seen.add(next);pending.push(next)}\n          return seen;\n        };\n        const mainsKeys=mains.map(c=>componentKey(c.id));\n        const trafos=project.components.filter(c=>c.typeId==='bell-transformer');\n        const validTrafos=trafos.every(t=>!project.wires.some(w=>\n          [w.from,w.to].some(r=>r?.c===t.id&&!['S1','S2'].includes(r.p))));\n        const safeIslands=project.components.filter(c=>c.typeId==='bell-electronic').every(c=>{\n          const seen=reach(componentKey(c.id));\n          return trafos.some(t=>seen.has(componentKey(t.id)))&&!mainsKeys.some(k=>seen.has(k));\n        })&&trafos.every(t=>{const seen=reach(componentKey(t.id));return !mainsKeys.some(k=>seen.has(k))});\n        if(certain&&validTrafos&&safeIslands)mainsPresent=false;\n      }";
const text=original.toString('utf8'),fixed=Buffer.from(text.replace(anchor,replacement));
assert.equal(blob(original),base);assert.equal(text.split(anchor).length,2);assert.equal(blob(fixed),candidate);
const report={base,candidate,head:'91e4cda754974ef324b74c1072403466ac713817',platform:process.platform,node:process.version,checks:[],regression:{},errors:[],requests:[]};
const flush=()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
async function check(name,fn){try{const evidence=await fn();report.checks.push({name,pass:true,evidence});console.log('PASS '+name)}catch(e){report.checks.push({name,pass:false,error:String(e.stack||e)});console.error('FAIL '+name,e.message)}finally{flush()}}
const C=(id,typeId,x,y,state=false)=>({id,typeId,ref:id,label:id,x,y,rotation:0,state});
const W=(a,p,b,q)=>({id:a+p+b+q,from:{c:a,p},to:{c:b,p:q},color:'#e53935',points:[]});
const fixture=()=>({version:7,projectId:'bell-p0-qa-fixture',name:'Zil P0 test',workspaceMode:'building',components:[C('tr','bell-transformer',100,100),C('b','bell-push',310,100),C('z','bell-electronic',550,100),C('d','bell-light-push',310,300),C('k','door-release',550,300),C('m','supply-1p',850,100),C('sw','wall-switch',1050,100,true),C('l','lampholder-e27',1250,100)],wires:[W('tr','S1','b','13'),W('b','14','z','1'),W('z','2','tr','S2'),W('tr','S1','d','13'),W('d','14','k','A1'),W('k','A2','tr','S2'),W('m','L','sw','13'),W('sw','14','l','X1'),W('l','X2','m','N')],junctions:[]});
const state=p=>Object.fromEntries(p.components.map(c=>[c.id,!!c._active]));
async function browser(mode){
 const {chromium}=require('playwright');const b=await chromium.launch({channel:'msedge',headless:true});
 try{const ctx=await b.newContext({viewport:{width:1600,height:1000}});await ctx.route(/^https?:\/\//,r=>{report.requests.push(r.request().url());return r.abort()});
 const p=await ctx.newPage();p.on('pageerror',e=>report.errors.push(e.message));p.on('requestfailed',r=>{if(r.url().startsWith('file:'))report.errors.push(r.url())});p.on('dialog',d=>d.dismiss());
 await p.goto(pathToFileURL(path.join(root,'dist/index.html')).href,{waitUntil:'load',timeout:90000});
 await p.waitForFunction(()=>window.DTSStudio&&window.DTSEditor,{},{timeout:45000});await p.evaluate(async()=>{await DTSStudio.ready});
 const ack=p.locator('#safetyAcknowledge');if(await ack.isVisible())await ack.click();
 await p.evaluate(f=>DTSStudio.load(f),fixture());await p.locator('#simulateBtn').click();
 const read=()=>p.evaluate(()=>({running:DTSEditor.running,status:document.querySelector('#statusText').textContent,active:Object.fromEntries(DTSEditor.getProject().components.map(c=>[c.id,!!c._active]))}));
 const r=await read();if(mode==='old'){assert.equal(r.running,false);assert.match(r.status,/zil trafosu gereklidir/i);await p.screenshot({path:path.join(out,'old-warning.png')});return r;}
 assert.equal(r.running,true);assert.equal(r.active.l,true);
 const frames=[];for(const [i,bv,dv,sv] of [[0,true,false,true],[1,false,true,true],[2,true,true,true],[3,false,false,true],[4,true,true,false]]){
 await p.evaluate(([b,d,s])=>{const p=DTSEditor.getProject();for(const [id,v] of [['b',b],['d',d],['sw',s]])p.components.find(c=>c.id===id).state=v;DTSEditor.render(true)},[bv,dv,sv]);
 const s=await read();assert.equal(s.running,true);assert.equal(s.active.z,bv);assert.equal(s.active.k,dv);assert.equal(s.active.l,sv);frames.push(s);await p.screenshot({path:path.join(out,'fixed-frame-'+i+'.png')});
 }
 const unsafe=fixture();unsafe.wires.push(W('m','L','b','13'));await p.evaluate(f=>DTSStudio.load(f),unsafe);await p.locator('#simulateBtn').click();const rejected=await read();assert.equal(rejected.running,false);assert.match(rejected.status,/zil trafosu gereklidir/i);await p.screenshot({path:path.join(out,'fixed-unsafe-warning.png')});return {frames,rejected};
 }finally{await b.close()}
}
function native(){
 const sim=require(path.join(root,'dist/simulation.js')),defs=require(path.join(root,'scripts/qa-tutorial-1655-simulation-v11920.cjs')).catalog();const rows=[];
 for(const [bv,dv,sv] of [[true,false,true],[false,true,true],[true,true,true],[false,false,true],[true,true,false]]){const p=fixture();for(const [id,v] of [['b',bv],['d',dv],['sw',sv]])p.components.find(c=>c.id===id).state=v;const r=sim.solve(p,defs,{now:1000}),s=state(p);assert.ok(r.stable&&!r.blocked&&!r.shortCircuit);assert.equal(s.z,bv);assert.equal(s.k,dv);assert.equal(s.l,sv);rows.push(s)}
 for(const wire of [W('m','L','b','13'),W('m','L','b','14'),W('tr','P1','b','13')]){const p=fixture();p.wires.push(wire);const r=sim.solve(p,defs,{now:1000});assert.equal(r.blocked,true);assert.equal(r.reason,'bell-transformer-required');}
 return rows;
}
function regression(mode){
 const logfile=path.join(out,mode+'-runner.log'),fd=fs.openSync(logfile,'w');let result;
 try{result=spawnSync(process.execPath,['scripts/run-tests.cjs'],{cwd:root,stdio:['ignore',fd,fd],timeout:18*60*1000,windowsHide:true});}finally{fs.closeSync(fd)}
 const tap=path.join(root,'build','tests.tap');assert.ok(fs.existsSync(tap),'missing TAP');const log=fs.readFileSync(tap,'utf8');fs.copyFileSync(tap,path.join(out,mode+'.tap'));
 const rows=log.split(/\r?\n/).map(l=>l.match(/^(\s*)(not ok|ok)\s+\d+\s+-\s+(.*)$/)).filter(Boolean).map(m=>({depth:m[1].length,pass:m[2]==='ok',name:m[3].replace(/\s+#\s+(SKIP|TODO).*$/,'').trim(),directive:m[3].match(/\s+#\s+(SKIP|TODO)/)?.[1]||''}));
 const totals=Object.fromEntries([...log.matchAll(/^# (tests|pass|fail|skipped|cancelled|todo) (\d+)\s*$/gm)].map(m=>[m[1],Number(m[2])]));
 report.regression[mode]={status:result.status,signal:result.signal,error:result.error?.message,totals,rows:rows.length};flush();assert.ok(!result.error&&!result.signal&&[0,1].includes(result.status),'regression incomplete');assert.ok(totals.tests>0&&totals.tests===totals.pass+totals.fail+totals.skipped+totals.cancelled+totals.todo,'TAP totals missing/inconsistent');return {rows,totals};
}
(async()=>{let oldRun,newRun;try{
 assert.equal(process.platform,'win32');
 await check('old browser reproduces defect',()=>browser('old'));
 fs.writeFileSync(target,fixed);
 await check('fixed full native solver',native);
 await check('fixed Windows Edge file URL, real RUN, independent loads, safety block',()=>browser('fixed'));
 fs.writeFileSync(target,original);
 await check('complete baseline regression',()=>{oldRun=regression('old');return oldRun.totals});
 fs.writeFileSync(target,fixed);
 await check('complete candidate regression',()=>{newRun=regression('fixed');return newRun.totals});
 await check('no new failures, no lost test cases',()=>{assert.ok(oldRun&&newRun,'incomplete pair');assert.equal(oldRun.rows.length,newRun.rows.length);const delta=[];for(let i=0;i<oldRun.rows.length;i++){const x=oldRun.rows[i],y=newRun.rows[i];if(x.depth!==y.depth||x.name!==y.name||x.directive!==y.directive||(x.pass&&!y.pass))delta.push({i,x,y})}fs.writeFileSync(path.join(out,'regression-delta.json'),JSON.stringify(delta,null,2));assert.equal(delta.length,0);return {newFailures:0,old:oldRun.totals,fixed:newRun.totals}});
 }catch(e){report.fatal=String(e.stack||e)}finally{fs.writeFileSync(target,original);report.restored=blob(fs.readFileSync(target))===base;flush();console.log(JSON.stringify(report,null,2));if(report.checks.length!==6||report.checks.some(c=>!c.pass)||report.fatal||report.errors.length||report.requests.length||!report.restored)process.exitCode=1}})();
