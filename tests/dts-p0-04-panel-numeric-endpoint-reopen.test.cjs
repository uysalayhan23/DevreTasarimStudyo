'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Projects=require('../dist/project-store.js');
const PanelWiring=require('../dist/panel-wiring.js');
const Panel=require('../dist/panel.js');

const legacy=(first=7,second=8)=>({
 version:7,workspaceMode:'panel',components:[],wires:[],
 panel:{
  items:[{id:first,typeId:'resistor',x:10,y:10,w:20,h:10},{id:second,typeId:'lamp-green',x:50,y:10,w:20,h:10}],
  rails:[],ducts:[],
  wires:[{id:9,from:{c:first,p:'1'},to:{c:second,p:'X1'},points:[]}]
 }
});
const reopen=project=>Projects.parse(JSON.stringify(project));

test('P0-04 legacy numeric panel endpoint owners reopen',()=>{
 const p=reopen(legacy());
 assert.equal(p.panel.wires[0].from.c,'7');
 assert.equal(p.panel.wires[0].to.c,'8');
});
test('P0-04 numeric zero owner remains valid',()=>{
 assert.equal(reopen(legacy(0,8)).panel.wires[0].from.c,'0');
});
test('P0-04 legacy panel is editable with matching item and wire IDs',()=>{
 const p=reopen(legacy());
 PanelWiring.normalize(p.panel);
 assert.equal(p.panel.items[0].id,p.panel.wires[0].from.c);
 assert.equal(p.panel.items[1].id,p.panel.wires[0].to.c);
});
test('P0-04 legacy numeric panel opens through actual editor panel normalization',()=>{
  const original=legacy();
  for(const item of original.panel.items){item.mount='plate';item.depth=20}
  const p=reopen(original);
  assert.equal(typeof p.panel.items[0].id,'number','file reader keeps historical numeric item IDs');
  const editable=Panel.normalize(p.panel);
  assert.deepEqual(editable.items.map(i=>i.id),['7','8']);
  assert.equal(editable.wires[0].id,'9');
  assert.deepEqual([editable.wires[0].from.c,editable.wires[0].to.c],['7','8']);
  assert.equal(p.panel.items[0].id,7,'normalization does not rewrite the imported panel item');
  assert.equal(original.panel.items[0].id,7,'caller-owned saved project stays unchanged');
});
test('P0-04 editor rejects numeric/string panel identity collision without corrupting the input',()=>{
  const p=legacy();for(const item of p.panel.items){item.mount='plate';item.depth=20}
  p.panel.items.push({...p.panel.items[0],id:'7',x:100});
  assert.throws(()=>Panel.normalize(p.panel),/Pano projesindeki konum veya ölçü bilgileri geçersiz/);
  assert.equal(p.panel.items[0].id,7,'rejected import keeps its original identity');
});
test('P0-04 mixed numeric and string identities reopen',()=>{
 const p=reopen(legacy(7,'8'));
 assert.equal(p.panel.wires[0].from.c,'7');
 assert.equal(p.panel.wires[0].to.c,'8');
});
test('P0-04 missing numeric owner remains rejected',()=>{
 const p=legacy();p.panel.wires[0].from.c=99;
 assert.throws(()=>reopen(p),/Pano kablo uç referansı geçersiz/);
});
test('P0-04 numeric and string duplicate owners remain rejected',()=>{
 const p=legacy();p.panel.items.push({id:'7',typeId:'resistor'});
 assert.throws(()=>reopen(p),/Pano malzeme kimliği eksik veya tekrarlı/);
});
test('P0-04 missing pin remains rejected',()=>{
 const p=legacy();p.panel.wires[0].from={c:7};
 assert.throws(()=>reopen(p),/Pano kablo uç referansı geçersiz/);
});
test('P0-04 modern string identities remain unchanged',()=>{
 const p=reopen(legacy('7','8'));
 assert.equal(p.panel.wires[0].from.c,'7');
 assert.equal(p.panel.wires[0].to.c,'8');
});
test('P0-04 reopening does not mutate caller-owned source',()=>{
 const p=legacy();reopen(p);
 assert.equal(typeof p.panel.wires[0].from.c,'number');
});
