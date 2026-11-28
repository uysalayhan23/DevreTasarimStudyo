'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Lines=require('../dist/conductors.js');
const defs={
 dc:{id:'dc',kind:'supply-dc-plus',pins:[{id:'P'},{id:'M'}]},
 bench:{id:'bench',kind:'generic',arduinoRole:'bench-supply',pins:[{id:'P'},{id:'M'}]},
 pwm:{id:'pwm',kind:'pwm-generator',pins:[{id:'V+'},{id:'GND'},{id:'OUT'}]},
 sensor:{id:'sensor',kind:'sensor',pins:[{id:'BN'},{id:'BU'},{id:'BK'}]},
 motor:{id:'motor',kind:'motor-dc',pins:[{id:'+'},{id:'−'}]},
 load:{id:'load',kind:'resistor',pins:[{id:'1'},{id:'2'}]},
 ac:{id:'ac',kind:'supply',pins:[{id:'L'},{id:'N'}]},
 meter:{id:'meter',kind:'multimeter',pins:[{id:'V'},{id:'COM'}]},
 rect:{id:'rect',kind:'rectifier',pins:[{id:'+'},{id:'−'}]},
 loadcell:{id:'load-cell',kind:'load-cell',pins:[{id:'EX+'},{id:'EX−'},{id:'SIG+'},{id:'SIG−'}]}
};
const wire=(id,a,ap,b,bp,color='#8b5a2b',role='CONTROL')=>
 ({id,from:{c:a,p:ap},to:{c:b,p:bp},color,role,size:'1.5 mm²',points:[]});
const fresh=()=>({components:Object.keys(defs).map(id=>({id,typeId:id})),wires:[],junctions:[]});
const rgb={pos:'#e53935',neg:'#111827'};
test('loaded legacy lesson and editable project wires inherit DC supply colors',()=>{
 const p=fresh();p.wires=[
  wire('wp','dc','P','pwm','V+'),
  wire('wm','dc','M','pwm','GND'),
  wire('ws','pwm','OUT','load','1','#8b5cf6','SIGNAL'),
  wire('wa','ac','L','meter','V','#e53935','L1'),
  wire('wmotor','load','2','motor','−','#43a047','SIGNAL')
 ];
 Lines.initialize(p,defs);
 assert.equal(p.wires[0].color,rgb.pos);
 assert.equal(p.wires[1].color,rgb.neg);
 assert.equal(p.wires[2].color,'#8b5cf6');
 assert.equal(p.wires[3].color,'#e53935');
 assert.notEqual(p.wires[4].color,rgb.neg,'switched motor minus is not automatically GND');
 p.wires[0].color='#8b5a2b';p.wires[1].color='#43a047';
 Lines.synchronize(p,defs);
 assert.equal(p.wires[0].color,rgb.pos);assert.equal(p.wires[1].color,rgb.neg);
});
test('new wire and reconnect planning prefers fixed terminal colors',()=>{
 const p=fresh();Lines.initialize(p,defs);
 assert.equal(Lines.plan(p,defs,{c:'dc',p:'P'},{c:'load',p:'1'},'#808080','1.5').color,rgb.pos);
 assert.equal(Lines.plan(p,defs,{c:'bench',p:'M'},{c:'pwm',p:'GND'},'#e53935','1.5').color,rgb.neg);
 assert.equal(Lines.plan(p,defs,{c:'pwm',p:'OUT'},{c:'load',p:'2'},'#8b5cf6','1.5').color,'#8b5cf6');
});
test('locked DC power polarity rejects manual recoloring',()=>{
 const p=fresh();p.wires=[wire('red','dc','P','load','1'),wire('black','dc','M','load','2')];
 Lines.initialize(p,defs);
 assert.equal(Lines.recolor(p,defs,'red','#8b5a2b').ok,false);
 assert.equal(Lines.recolor(p,defs,'black','#e53935').ok,false);
 assert.equal(p.wires[0].color,rgb.pos);assert.equal(p.wires[1].color,rgb.neg);
});
test('sensor and rectifier supply terminal colors are polarity aware',()=>{
 const p=fresh();p.wires=[
  wire('bn','sensor','BN','load','1'),wire('bu','sensor','BU','load','2'),
  wire('rplus','rect','+','motor','+'),wire('rminus','rect','−','motor','−')
 ];
 Lines.initialize(p,defs);
 assert.equal(p.wires[0].color,rgb.pos);
 assert.equal(p.wires[1].color,rgb.neg);
 assert.equal(p.wires[2].color,rgb.pos);
 assert.equal(p.wires[3].color,rgb.neg);
});
test('DC positive and negative cannot be joined without a conflict',()=>{
 const p=fresh();
 const attempt=Lines.plan(p,defs,{c:'dc',p:'P'},{c:'pwm',p:'GND'},'#808080','1.5');
 assert.equal(attempt.ok,false);
});

test('isolated load cell EX pins keep independent colors without losing polarity protection',()=>{
 const p=fresh();p.wires=[
  wire('explus','loadcell','EX+','load','1','#22d3ee'),
  wire('exminus','loadcell','EX−','load','2','#f472b6')
 ];
 Lines.initialize(p,defs);
 assert.deepEqual(p.wires.map(w=>w.color),['#22d3ee','#f472b6']);
 assert.ok(p.wires.every(w=>w.freeColor===true&&w.role==='FREE'));
 assert.equal(p.colorLocks['#22d3ee'],undefined);
 assert.equal(p.colorLocks['#f472b6'],undefined);
 assert.equal(Lines.plan(p,defs,{c:'loadcell',p:'EX+'},{c:'loadcell',p:'EX−'},'#808080',1.5).ok,false);
 assert.equal(Lines.powerTerminalPolarity(defs.loadcell,{id:'SIG+'}),null);
 assert.equal(Lines.powerTerminalPolarity(defs.loadcell,{id:'SIG−'}),null);
});
test('external DC/rectifier supply still fixes colors on a free EX net',()=>{
 const p=fresh();p.wires=[
  wire('source-plus','dc','P','loadcell','EX+','#ffffff'),
  wire('source-minus','dc','M','loadcell','EX−','#ffffff'),
  wire('rect-plus','rect','+','load','1','#ffffff')
 ];
 Lines.initialize(p,defs);
 assert.deepEqual(p.wires.map(w=>w.color),[rgb.pos,rgb.neg,rgb.pos]);
 assert.equal(Lines.recolor(p,defs,'source-plus','#22d3ee').ok,false);
 assert.equal(Lines.recolor(p,defs,'source-minus','#f472b6').ok,false);
 assert.equal(Lines.plan(p,defs,{c:'dc',p:'M'},{c:'loadcell',p:'EX+'},'#ffffff',1.5).ok,false);
 const rectNet=fresh();rectNet.wires=[wire('rect-ex','rect','+','loadcell','EX+','#ffffff')];
 Lines.initialize(rectNet,defs);assert.equal(rectNet.wires[0].color,rgb.pos);
});
