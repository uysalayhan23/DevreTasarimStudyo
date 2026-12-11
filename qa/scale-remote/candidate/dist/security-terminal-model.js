/* SEC-02: source-backed metadata, separate abstract topology exercise; no field approval. */
(function(root){'use strict';
const catalog=Object.freeze({
 xpert7:Object.freeze({manufacturer:'Apollo Fire Detectors',model:'45681-210APO',name:'XPERT 7 Base',role:'detector-base',polaritySensitive:false,source:'https://apollo-fire.co.uk/products/xp95/base/45681-210apo-xpert-7-base/'}),
 sounderBase:Object.freeze({manufacturer:'Apollo Fire Detectors',model:'45681-278APO',name:'XP95 Sounder Base',role:'sounder-base',polaritySensitive:true,source:'https://apollo-fire.co.uk/products/xp95/av/45681-278apo-xp95-sounder-base/'})
});
const training=Object.freeze({fieldApproved:false,protocol:'SEC-EDU',models:Object.freeze(['training-detector','training-sounder']),addressRange:Object.freeze([1,99]),note:'Sanal kimlik aralığı ve OUT/RETURN uçları eğitim modeline aittir; üretici terminali veya saha uyumluluğu değildir.'});
const id=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(v);
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function validate(p){
 if(!object(p)||!Array.isArray(p.zones)||!Array.isArray(p.loops))return ['PROJECT_INVALID'];
 const errors=new Set(),zoneIds=new Set(),loopIds=new Set();
 for(const z of p.zones){if(!object(z)||!id(z.id)||zoneIds.has(z.id)){errors.add('ZONE_ID');continue;}zoneIds.add(z.id);if(z.termination!==true)errors.add('ZONE_TERMINATION:'+z.id);if(!Array.isArray(z.devices)||!z.devices.length||!z.devices.every(id)||new Set(z.devices).size!==z.devices.length)errors.add('ZONE_DEVICES:'+z.id);}
 for(const l of p.loops){
  if(!object(l)||!id(l.id)||loopIds.has(l.id)){errors.add('LOOP_ID');continue;}loopIds.add(l.id);
  if(!Array.isArray(l.devices)||!l.devices.length||!Array.isArray(l.links)){errors.add('LOOP_TOPOLOGY:'+l.id);continue;}
  const devices=new Set(),addresses=new Set(),ordered=['OUT'];
  for(const d of l.devices){if(!object(d)||!id(d.id)||['OUT','RETURN'].includes(d.id)||devices.has(d.id)){errors.add('DEVICE_ID:'+l.id);continue;}devices.add(d.id);ordered.push(d.id);
   if(!Number.isInteger(d.address)||d.address<training.addressRange[0]||d.address>training.addressRange[1])errors.add('ADDRESS_INVALID:'+l.id+':'+d.id);else if(addresses.has(d.address))errors.add('ADDRESS_DUPLICATE:'+l.id);else addresses.add(d.address);
   if(!training.models.includes(d.model))errors.add((Object.hasOwn(catalog,d.model)?'MODEL_UNVERIFIED:':'MODEL_UNKNOWN:')+l.id+':'+d.id);
  }
  ordered.push('RETURN');const expected=ordered.slice(1).map((v,i)=>[ordered[i],v]);
  const edge=e=>JSON.stringify(e);const actual=l.links;
  if(actual.length!==expected.length||!actual.every(e=>Array.isArray(e)&&e.length===2&&e.every(id))||new Set(actual.map(edge)).size!==actual.length||!expected.every(e=>actual.some(a=>edge(a)===edge(e))))errors.add('LOOP_TOPOLOGY:'+l.id);
 }
 return [...errors];
}
const api={catalog,training,validate};if(typeof module==='object'&&module.exports)module.exports=api;else {root.DTSSecurityTerminal=api;
 const init=()=>{const d=root.document,by=x=>d.getElementById(x);if(!by('sec02-model'))return;
 by('sec02-catalog').textContent=Object.values(catalog).map(v=>v.name+' ('+v.model+'): '+(v.polaritySensitive?'polariteye duyarlı':'polariteye duyarsız')).join(' · ')+'. Gerçek panel uyumluluğu doğrulanmadı.';
 const render=()=>{const p={zones:[{id:'Z1',devices:['D1'],termination:by('sec02-eol').checked}],loops:[{id:'L1',devices:[{id:'A',address:1,model:'training-detector'},{id:'B',address:by('sec02-address').valueAsNumber,model:'training-sounder'}],links:[['OUT','A'],['A','B']]}]};if(by('sec02-return').checked)p.loops[0].links.push(['B','RETURN']);const e=validate(p);const messages={'ZONE_TERMINATION:Z1':'Sanal zone sonlandırması eksik','LOOP_TOPOLOGY:L1':'Sanal loop dönüş yolu eksik veya hatalı','ADDRESS_DUPLICATE:L1':'Aynı loop üzerinde adres çakışması','ADDRESS_INVALID:L1:B':'Sanal adres geçersiz (1–99)'};by('sec02-result').textContent=e.length?e.map(x=>messages[x]||x).join(' · '):'Sanal topoloji doğru; saha kabulü değildir.';};
 by('sec02-validate').addEventListener('click',render);for(const n of ['sec02-eol','sec02-return','sec02-address'])by(n).addEventListener('change',render);render();};
 if(root.document){if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',init,{once:true});else init();}}

})(typeof window==='object'?window:globalThis);
