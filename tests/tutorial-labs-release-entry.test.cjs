'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createApp}=require('./helpers/offline-dom.cjs');
const version='20261203-lab-visual07-release1',dist=path.resolve(__dirname,'../dist');
function setup(){const e=createApp({dashboard:true});e.$('#tutorialLabPanel').scrollIntoView=()=>{};return e;}
test('release HTML, CSS and actual loaded module have one identity and illustrated cards',()=>{const e=setup(),h=fs.readFileSync(path.join(dist,'index.html'),'utf8');a.equal(e.window.DTSTutorialLabs.release,version);a.ok(h.includes('tutorial-labs.js?rev='+version));a.ok(h.includes('tutorial-labs-release.css?rev='+version));a.equal(e.$('#tutorialLabHub').getAttribute('data-lab-release'),version);a.equal(e.document.querySelectorAll('.tutorial-lab-card svg').length,2);a.match(e.$('#labReleaseStatus').textContent,/VISUAL-07.*R1/);});
test('actual dashboard cards open current motor and transformer experiences, then return',()=>{const e=setup(),p=e.$('#tutorialLabPanel');for(const k of ['motor','transformer']){const b=e.$('[data-tutorial-lab-open="'+k+'"]');a.equal(b.disabled,false);b.click();a.equal(p.hidden,false);a.match(p.textContent,/VISUAL-07.*R1/);a.ok(k==='motor'?p.querySelector('[data-phase-quiz]'):p.querySelector('[data-ph-exp-zoom]'));p.querySelector('[data-tutorial-lab-back]').click();a.equal(p.hidden,true);}});
test('old or mismatched HTML cannot silently open new labs',()=>{const e=setup(),h=e.$('#tutorialLabHub'),b=e.$('[data-tutorial-lab-open="motor"]');h.setAttribute('data-lab-release','old');b.click();a.equal(e.$('#tutorialLabPanel').hidden,true);a.equal(b.disabled,true);a.match(e.$('#labReleaseStatus').textContent,/uyuşmuyor/);});
test('real lazy tutorial bootstrap opens both lab cards even if separate curriculum fails',async()=>{
 const e=setup(),d=e.document,head=d.querySelector('head'),append=head.appendChild.bind(head),loaded=[],errors=[];d.head=head;
 // Test-only adapter: execute exact requested local script bytes and deliver load/error events.
 Object.getPrototypeOf(d.body).scrollIntoView=function(){};
 head.appendChild=el=>{if(el.tagName!=='SCRIPT'||!el.src)return append(el);el.setAttribute('src',el.src);append(el);const file=el.src.split('?')[0];queueMicrotask(()=>{try{vm.runInContext(fs.readFileSync(path.join(dist,file),'utf8'),e.window,{filename:file});loaded.push(file);el.setAttribute('data-loaded','1');el.emit('load');}catch(err){errors.push({file,message:String(err)});el.emit('error');}});return el;};
 const entry=e.$('[data-open-tutorial]');entry.click();for(let i=0;i<300&&entry.disabled;i++)await new Promise(resolve=>setImmediate(resolve));
 a.ok(loaded.includes('tutorial-mode.js'));a.ok(loaded.includes('tutorial-enhancements.js'));a.equal(entry.disabled,false);a.equal(e.$('#tutorialDashboard').hidden,false);a.match(e.$('#labReleaseStatus').textContent,/VISUAL-07.*R1/);
 for(const [kind,selectors] of [['motor',['[data-motor-cutaway]','[data-phase-step]','[data-motor-load-visual]']],['transformer',['[data-ph-exp-zoom]','[data-loss-exp-square]']]]){e.$('[data-tutorial-lab-open="'+kind+'"]').click();const p=e.$('#tutorialLabPanel');a.equal(p.hidden,false);for(const s of selectors)a.ok(p.querySelector(s),s);p.querySelector('[data-tutorial-lab-back]').click();a.equal(p.hidden,true);}
 console.log('LAZY_BOOTSTRAP',JSON.stringify({loaded,errors}));
});
