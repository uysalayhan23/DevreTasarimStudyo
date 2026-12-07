'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const mode=fs.readFileSync(require.resolve('../dist/tutorial-mode.js'),'utf8');
const enh=fs.readFileSync(require.resolve('../dist/tutorial-enhancements.js'),'utf8');
const KEY='dts-tutorial-coach-ui-v11920';
function fixture(initial={},deny=''){
 const store=new Map([[KEY,JSON.stringify(initial)]]),classes=new Set(),listeners=[],attributes=new Map();
 let p={tutorialLesson:{id:'lesson',phase:'quiz'}},writes=0;
 const bar={setAttribute(){},querySelector:()=>({})};
 const coach={hidden:false,style:{},classList:{contains:k=>classes.has(k),toggle(k,v){if(v)classes.add(k);else classes.delete(k)}},querySelector:s=>s.includes('float-bar')?bar:null,focus(){}};
 const reopen={textContent:'',setAttribute(k,v){attributes.set(k,v)}};const panel={hidden:false};
 const root={innerWidth:1000,innerHeight:700,DTSTutorialLessons:{byId:{lesson:{id:'lesson'}},lessons:[]},DTSEditor:{getProject:()=>p},localStorage:{getItem(k){if(deny==='all')throw Error('blocked');return store.get(k)??null},setItem(k,v){if(deny)throw Error('blocked');writes++;store.set(k,v)}},document:{readyState:'loading',querySelector:s=>({'#tutorialCoach':coach,'#tutorialCoachPanelControl':panel,'#tutorialCoachReopen':reopen})[s]??null,addEventListener:(e,fn)=>listeners.push([e,fn]),querySelectorAll:()=>[]},addEventListener(){}};
 // Access existing production UI helpers in their original closure, without replacing their logic.
 vm.runInNewContext(mode.replace('const api={renderDashboard,','const api={applyCoachUi,coachUiState,toggleCoachMinimize,renderDashboard,'),{window:root});
 const api=root.DTSTutorialMode;api.applyCoachUi(coach);
 vm.runInNewContext(enh,{window:root,queueMicrotask(){}});
 listeners.filter(x=>x[0]==='DOMContentLoaded').at(-1)[1]();
 const e=root.DTSTutorialEnhancements;
 return {api,e,coach,panel,reopen,classes,expanded:()=>attributes.get('aria-expanded'),stored:()=>JSON.parse(store.get(KEY)),writes:()=>writes,redraw(){api.applyCoachUi(coach);e.enforce()},leave(){p={};e.enforce()},enter(){p={tutorialLesson:{id:'lesson',phase:'quiz'}};api.applyCoachUi(coach);e.enforce()},click(which){listeners.filter(x=>x[0]==='click').at(-2)[1]({target:{closest:s=>s===`[data-tutorial-coach-${which}]`?{}:null},preventDefault(){},stopImmediatePropagation(){}})}};
}
test('stored hidden coach stays hidden when enhancements bind or render',()=>{const h=fixture({hidden:true,minimized:true});assert.equal(h.coach.hidden,true);assert.equal(h.expanded(),'false');assert.equal(h.classes.has('is-minimized'),true);h.redraw();assert.equal(h.coach.hidden,true);assert.equal(h.writes(),0)});
test('toggle from persisted hidden state reopens and updates aria exactly once',()=>{const h=fixture({hidden:true});h.click('toggle');assert.equal(h.coach.hidden,false);assert.equal(h.expanded(),'true');assert.equal(h.stored().hidden,false);assert.equal(h.writes(),1);h.redraw();assert.equal(h.coach.hidden,false)});
for(const denied of ['write','all'])test('closing then minimizing and redrawing cannot resurrect hidden coach with '+denied+' storage denied',()=>{const h=fixture({},denied);h.click('close');assert.equal(h.coach.hidden,true);h.api.toggleCoachMinimize();assert.equal(h.coach.hidden,true);h.redraw();assert.equal(h.coach.hidden,true);assert.equal(h.expanded(),'false');h.click('toggle');h.redraw();assert.equal(h.coach.hidden,false);assert.equal(h.expanded(),'true')});
test('leaving a lesson must not turn a visible preference into hidden',()=>{const h=fixture({hidden:false});h.leave();assert.equal(h.coach.hidden,true);assert.equal(h.panel.hidden,true);h.enter();assert.equal(h.coach.hidden,false);assert.equal(h.panel.hidden,false);assert.equal(h.expanded(),'true');assert.equal(h.writes(),0)});
test('normal hide and restore retains minimized preference and unrelated settings',()=>{const h=fixture({hidden:false,minimized:true,width:345,unrelated:'preserve'});h.click('close');h.redraw();assert.equal(h.coach.hidden,true);h.click('toggle');h.redraw();assert.equal(h.coach.hidden,false);assert.equal(h.classes.has('is-minimized'),true);assert.equal(h.stored().unrelated,'preserve');assert.equal(h.stored().width,345);assert.equal(h.writes(),2)});
