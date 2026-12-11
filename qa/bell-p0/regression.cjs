'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'bell-p0-evidence'),target=path.join(root,'dist','simulation.js');
fs.mkdirSync(out,{recursive:true});
const blob=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const original=fs.readFileSync(target),base='d2c41987b90d0be4a35af307e8b105d4af160cd1',candidate='5c8bb3b047b2bee6e5e185d73987003dbf8835a3';
const anchor="      const mainsPresent=project.components.some(c=>['supply-1p','supply-3p'].includes(c.typeId));",replacement="      // Relax the workspace-wide block only for proven separate wiring islands.\n      // All device terminals are conservatively treated as potentially joined,\n      // even when a switch is open. Do not change the electrical solver itself.\n      const mains=project.components.filter(c=>['supply-1p','supply-3p'].includes(c.typeId));\n      let mainsPresent=mains.length>0;\n      if(mainsPresent&&bellTrafo){\n        const graph=new Map(),componentKey=id=>JSON.stringify(['c',id]),\n          junctionKey=id=>JSON.stringify(['j',id]);\n        let certain=true;\n        const add=k=>{if(graph.has(k))certain=false;else graph.set(k,new Set())};\n        for(const c of project.components)add(componentKey(c.id));\n        for(const j of project.junctions||[])add(junctionKey(j.id));\n        const key=r=>r?.j?junctionKey(r.j):r?.c?componentKey(r.c):null;\n        const link=(a,b)=>{\n          if(!graph.has(a)||!graph.has(b)){certain=false;return}\n          graph.get(a).add(b);graph.get(b).add(a);\n        };\n        for(const w of project.wires)link(key(w.from),key(w.to));\n        for(const c of project.components)if(definition(byId,c)?.probeColor&&c.probeTarget){\n          const target=Leads.resolve(project,byId,c.probeTarget);\n          if(target)link(componentKey(c.id),key(target));\n        }\n        const reach=k=>{\n          const seen=new Set([k]),pending=[k];\n          for(let i=0;i<pending.length;i++)for(const next of graph.get(pending[i])||[])\n            if(!seen.has(next)){seen.add(next);pending.push(next)}\n          return seen;\n        };\n        const mainsKeys=mains.map(c=>componentKey(c.id));\n        const trafos=project.components.filter(c=>c.typeId==='bell-transformer');\n        const validTrafos=trafos.every(t=>!project.wires.some(w=>\n          [w.from,w.to].some(r=>r?.c===t.id&&!['S1','S2'].includes(r.p))));\n        const safeIslands=project.components.filter(c=>c.typeId==='bell-electronic').every(c=>{\n          const seen=reach(componentKey(c.id));\n          return trafos.some(t=>seen.has(componentKey(t.id)))&&!mainsKeys.some(k=>seen.has(k));\n        })&&trafos.every(t=>{const seen=reach(componentKey(t.id));return !mainsKeys.some(k=>seen.has(k))});\n        if(certain&&validTrafos&&safeIslands)mainsPresent=false;\n      }";
const text=original.toString('utf8'),fixed=Buffer.from(text.replace(anchor,replacement));
assert.equal(blob(original),base);assert.equal(text.split(anchor).length,2);assert.equal(blob(fixed),candidate);
const {spawnSync:run}=require('node:child_process');
const files=fs.readdirSync(path.join(root,'tests')).filter(x=>x.endsWith('.test.cjs')).sort().map(x=>'tests/'+x);
const index=Number(process.env.SHARD_INDEX),shards=Number(process.env.SHARD_COUNT);
assert.ok(Number.isInteger(index)&&index>=0&&index<shards);assert.equal(files.length,976);
const chosen=files.filter((_,i)=>i%shards===index);
const report={index,shards,base,candidate,files:chosen,old:null,fixed:null,delta:[]};
const flush=()=>fs.writeFileSync(path.join(out,'shard-report.json'),JSON.stringify(report,null,2));
function execute(mode){
 const args=['--test','--test-concurrency=2','--test-reporter=tap',...chosen];
 const file=path.join(out,mode+'.tap'),fd=fs.openSync(file,'w');let r;
 try{r=run(process.execPath,args,{cwd:root,stdio:['ignore',fd,fd],timeout:22*60*1000,windowsHide:true});}finally{fs.closeSync(fd)}
 const log=fs.readFileSync(file,'utf8');
 const totals=Object.fromEntries([...log.matchAll(/^# (tests|pass|fail|skipped|cancelled|todo) (\d+)\s*$/gm)].map(m=>[m[1],Number(m[2])]));
 const rows=log.split(/\r?\n/).map(l=>l.match(/^(\s*)(not ok|ok)\s+\d+\s+-\s+(.*)$/)).filter(Boolean).map(m=>({depth:m[1].length,pass:m[2]==='ok',name:m[3].replace(/\s+#\s+(SKIP|TODO).*$/,'').trim(),directive:m[3].match(/\s+#\s+(SKIP|TODO)/)?.[1]||''}));
 report[mode]={status:r.status,signal:r.signal,error:r.error?.message,totals,rows};flush();
 assert.ok(!r.error&&!r.signal&&[0,1].includes(r.status),'process incomplete');assert.ok(totals.tests>0&&totals.tests===totals.pass+totals.fail+totals.skipped+totals.cancelled+totals.todo,'TAP totals incomplete');assert.equal(totals.cancelled,0);
}
try{flush();execute('old');fs.writeFileSync(target,fixed);execute('fixed');
 const a=report.old.rows,b=report.fixed.rows;
 if(a.length!==b.length)report.delta.push({length:[a.length,b.length]});
 for(let i=0;i<Math.min(a.length,b.length);i++){const x=a[i],y=b[i];if(x.depth!==y.depth||x.name!==y.name||x.directive!==y.directive||(x.pass&&!y.pass))report.delta.push({i,x,y})}
 report.pass=report.delta.length===0;assert.ok(report.pass,'regression delta');
}catch(e){report.fatal=String(e.stack||e);process.exitCode=1}finally{fs.writeFileSync(target,original);report.restored=blob(fs.readFileSync(target))===base;flush();console.log(JSON.stringify({index,count:chosen.length,old:report.old?.totals,fixed:report.fixed?.totals,delta:report.delta,fatal:report.fatal,restored:report.restored}));if(!report.restored)process.exitCode=1}
