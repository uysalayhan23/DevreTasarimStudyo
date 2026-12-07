'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.resolve(__dirname,'../dist/index.html'),'utf8');
test('new FBD and Ladder assets have distinct local cache revision tags',()=>{
 const expected={'studio.css':'20261030-timer-diagrams1-20261203-history-count1','fbd-view.js':'20261030-p1-03-stable-focus1','ladder-editor.js':'78adccb3c756'};
 const seen=[];for(const [asset,rev] of Object.entries(expected)){
  const matches=[...html.matchAll(new RegExp('(?:src|href)="'+asset.replace('.','\\.')+'\\?rev=([^"]+)"','g'))];
  assert.equal(matches.length,1,asset);assert.equal(matches[0][1],rev);seen.push(rev);
  assert.ok(fs.statSync(path.resolve(__dirname,'../dist',asset)).size>0,asset);
 }
 assert.equal(new Set(seen).size,seen.length);
 const F=require('../dist/fbd-view.js'),L=require('../dist/ladder-runtime.js');
 const p={version:1,rungs:[{id:'R1',paths:[[{type:'NO',ref:'I1'}]],coil:{type:'OUT',ref:'Q1'}}]},limits={inputCount:2,outputCount:1};
 const edit=F.editContactRef(p,'0:0:0','I2',limits);assert.equal(edit.ok,true);assert.equal(F.editContactRef(p,'0:0:0','I3',limits).ok,false);
 assert.equal(L.scan(edit.program,{I1:true,I2:false},{},0,limits).outputs.Q1,false);assert.equal(L.scan(edit.program,{I1:false,I2:true},{},0,limits).outputs.Q1,true);assert.equal(p.rungs[0].paths[0][0].ref,'I1');
});
test('offline startup still loads runtime before FBD and editor',()=>{
 const runtime=html.indexOf('src="ladder-runtime.js?rev='),
 fbd=html.indexOf('src="fbd-view.js?rev='),
 editor=html.indexOf('src="ladder-editor.js?rev=');
 assert.ok(runtime>=0&&fbd>runtime&&editor>fbd);
});
test('no HTTP server introduced and previous UI files retain their revision',()=>{
 assert.doesNotMatch(html,/127\\.0\\.0\\.1|http:\/\/localhost|http-server/);
 assert.match(html,/scene-layer-order\.js\?rev=20261028-priority-layers1/);
});
