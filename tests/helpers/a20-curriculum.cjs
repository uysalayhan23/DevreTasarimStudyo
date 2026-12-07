'use strict';
// Execute the production curriculum orchestration and its final guard, with a local
// script reader in place of the DOM's network-free script tag loader.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../dist');
let promise;
function curriculum(){return promise??=(async()=>{
 const ctx={console};ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
 function execute(file){vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});}
 execute('tutorial-lessons.js');
 ctx.L=ctx.DTSTutorialLessons;ctx.root=ctx;ctx.curriculumLoaded=false;ctx.curriculumPromise=null;
 const loaded=[];ctx.loadScript=async src=>{assert.match(src,/^tutorial-[a-z0-9-]+\.js\?v=[a-zA-Z0-9.-]+$/);const file=src.split('?')[0];assert.ok(!loaded.includes(file),file);execute(file);loaded.push(file);};
 const mode=fs.readFileSync(path.join(root,'tutorial-mode.js'),'utf8'),start=mode.indexOf('async function ensureCurriculumLoaded(){'),end=mode.indexOf('async function openHub(){',start);assert.ok(start>=0&&end>start);
 vm.runInContext(mode.slice(start,end),ctx);assert.equal(await ctx.ensureCurriculumLoaded(),true);assert.equal(ctx.curriculumLoaded,true);assert.equal(ctx.L,ctx.DTSTutorialLessons);assert.ok(loaded.includes('tutorial-source-outline.js')&&loaded.includes('tutorial-dc-native-batch-o.js'));return ctx.L;
})();}
module.exports={curriculum};
