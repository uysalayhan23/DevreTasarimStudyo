'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
test('free-work virtual power semiconductors appear in real electronics catalog without physical acceptance',()=>{
 const a=createApp(),lib=a.window.DTSEditor.library,root=a.$('#componentLibrary');
 const ids=['mq07-igbt-virtual','mq07-scr-virtual','mq07-triac-virtual'];
 for(const id of ids){const d=lib.find(x=>x.id===id);assert.ok(d);assert.equal(d.tutorialOnly,false);assert.equal(d.physicalAcceptance,false);assert.equal(d.classification.group,'semiconductors');assert.equal(root.querySelectorAll('[data-type="'+id+'"]').length,1,id);}
 for(const id of ['tutorial-igbt','tutorial-scr','tutorial-triac']){assert.equal(lib.find(x=>x.id===id).tutorialOnly,true);assert.equal(root.querySelectorAll('[data-type="'+id+'"]').length,0,id);}
});
