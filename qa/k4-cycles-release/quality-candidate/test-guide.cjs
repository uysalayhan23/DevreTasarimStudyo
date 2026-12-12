'use strict';
// Synthetic DOM unit test; not browser or Windows/Edge acceptance.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'part-guide.js'),'utf8');
const alts=[...src.matchAll(/^    \['([^']+)',\[/gm)].map(m=>m[1]);assert.equal(alts.length,6);
class Element{
 constructor(tag){this.tag=tag;this.children=[];this.style={};this.attrs={};this.hidden=false;this.className='';}
 append(...nodes){for(const n of nodes){if(n.parent){const a=n.parent.children;a.splice(a.indexOf(n),1)}n.parent=this;this.children.push(n)}}
 before(n){const p=this.parent;const i=p.children.indexOf(this);n.parent=p;p.children.splice(i,0,n)}
 setAttribute(k,v){this.attrs[k]=v}
 querySelector(s){return this.all(s)[0]||null}
 all(s){return this.children.flatMap(n=>[...(s.startsWith('.')?n.className.split(' ').includes(s.slice(1))?[n]:[]:n.tag===s?[n]:[]),...n.all(s)])}
}
const figures=alts.map(alt=>{const f=new Element('figure'),img=new Element('img'),c=new Element('figcaption');img.alt=alt;f.append(img,c);return f});
const unknown=new Element('figure'),unknownImg=new Element('img');unknownImg.alt='unknown';unknown.append(unknownImg,new Element('figcaption'));
const head=new Element('head');const document={head,createElement:t=>new Element(t),querySelectorAll:s=>{assert.equal(s,'figure.k4-cgi');return [...figures,unknown]}};
const ctx=vm.createContext({document});vm.runInContext(src+'\nk4PartGuide();',ctx);
let markers=0,checks=0;
for(const f of figures){const stage=f.querySelector('.k4-guide-stage'),panel=f.querySelector('.k4-guide-controls');assert.equal(stage.children[0].tag,'img');assert.equal(f.all('img').length,1);const toggle=panel.children[0],body=panel.children[1],list=body.querySelector('.k4-guide-list'),info=body.querySelector('.k4-guide-text');const dots=stage.all('.k4-guide-marker'),choices=list.children;assert.equal(dots.length,5);assert.equal(choices.length,5);assert(body.hidden&&dots.every(x=>x.hidden));toggle.onclick();assert.equal(toggle.attrs['aria-expanded'],'true');assert(!body.hidden&&dots.every(x=>!x.hidden));for(let i=0;i<5;i++){const d=dots[i],c=choices[i];for(const v of [d.style.left,d.style.top])assert(parseFloat(v)>0&&parseFloat(v)<100);d.onclick();assert(info.textContent.startsWith(`${i+1}. `));assert.equal(d.attrs['aria-pressed'],'true');assert.equal(c.attrs['aria-pressed'],'true');assert.equal(dots.filter(x=>x.attrs['aria-pressed']==='true').length,1);choices[(i+1)%5].onclick();assert.equal(dots[(i+1)%5].attrs['aria-pressed'],'true');checks+=2;}toggle.onclick();assert(body.hidden&&dots.every(x=>x.hidden));assert.equal(toggle.attrs['aria-expanded'],'false');toggle.onclick();assert.equal(dots[0].attrs['aria-pressed'],'true');markers+=dots.length;}
assert(!unknown.querySelector('.k4-guide-stage'));vm.runInContext('k4PartGuide();',ctx);assert(figures.every(f=>f.all('.k4-guide-stage').length===1));
console.log(JSON.stringify({synthetic_dom:'PASS',figures:figures.length,markers,selection_checks:checks,unknown_figure_unchanged:true,no_duplicate_markers:true,browser:'NOT_RUN',windows_edge:'NOT_RUN'},null,2));
