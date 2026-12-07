'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {curriculum:L,make}=require('./helpers/tutorial-opening-gate.cjs').openingGate();
const specs=[['electronic-switching-outline-061',7],['sensor-analog-apps-outline-051',19],['sensor-analog-apps-outline-052',7],['electronic-component-basics-outline-029',12],['digital-logic-apps-outline-016',9],['electronic-component-basics-outline-030',15],['sensor-analog-apps-outline-053',8],['electronic-component-basics-outline-031',0],['electronic-component-basics-outline-032',0],['electronic-component-basics-outline-033',11],['opamp-apps-outline-018',0],['electronic-component-basics-outline-034',0],['opamp-apps-outline-019',0],['opamp-apps-outline-020',14]];
const reject=(id,mutate)=>{const l=structuredClone(L.byId[id]);mutate(l);assert.throws(()=>make(l),/Özgün optik\/ses\/opamp kaynak devresi veya kabul sınırı değişmiş/,id);};
test('SC336–349 final authored wiring/reference cards open unchanged with honest acceptance',()=>{
 for(const [id,n] of specs){const l=L.byId[id],before=JSON.stringify(l);assert.equal(l.project.wires.length,n,id);assert.equal(l.steps.length,n,id);assert.equal(l.kind,n?'wiring':'quiz',id);assert.equal(l.pedagogyReview.physicalAcceptance,false,id);assert.equal(l.pedagogyReview.windowsVisualAcceptance,false,id);assert.equal(make(l).wires.length,n,id);assert.equal(JSON.stringify(l),before,id);}
});
for(const [id,n] of specs)test(id+' rejects authored source/terminal/reference and acceptance corruption',()=>{
 for(let i=0;i<n;i++){reject(id,l=>l.project.wires.splice(i,1));reject(id,l=>{l.project.wires[i].to.p='UNKNOWN'});reject(id,l=>{l.steps[i].to.p='UNKNOWN'});}
 for(let i=0;i<L.byId[id].project.components.length;i++){reject(id,l=>{l.project.components[i].ref='BAD'});reject(id,l=>{l.materials[i].typeId='BAD'});}
 if(n){reject(id,l=>{l.project.wires[0].id=l.project.wires[1].id});}else{reject(id,l=>{l.project.referenceOnly=false});}
 for(const field of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance','opticalCalibrationAcceptance','acousticCalibrationAcceptance','acPhaseAcceptance'])reject(id,l=>{l.pedagogyReview[field]=true});
 reject(id,l=>{l.pedagogyReview.nativeDynamicAcceptance=!l.pedagogyReview.nativeDynamicAcceptance});
});
test('authored IR and acoustic virtual model, Arduino sketch and signal threshold cannot be substituted',()=>{
 for(const id of ['electronic-component-basics-outline-029','electronic-component-basics-outline-030','electronic-component-basics-outline-033']){
  reject(id,l=>{delete l.project.virtualOpticalAcousticModel});
  reject(id,l=>{l.project.virtualOpticalAcousticModel='UNVERIFIED'});
 }
 for(const id of ['electronic-component-basics-outline-029','electronic-component-basics-outline-030','electronic-component-basics-outline-033','sensor-analog-apps-outline-053'])reject(id,l=>{l.project.components.find(c=>c.typeId==='arduino-uno').arduinoSketch='void setup(){} void loop(){}'});
 reject('sensor-analog-apps-outline-052',l=>{l.project.components.find(c=>c.id==='g1').dcVoltage=24});
});
