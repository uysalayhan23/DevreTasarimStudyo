/* SEC-06F: independent offline conceptual training model, NOT a real access controller. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DTSAccess=api;})(typeof window==='object'?window:globalThis,function(){
'use strict';
const labels={panel:'Sanal kontrol paneli',reader:'Kart okuyucu',supply:'Sanal DC kaynak',exit:'Çıkış isteği',contact:'Kapı konum kontağı',lock:'Sanal kilit',gate:'Turnike',sensor:'Geçiş algılayıcısı'};
const ports={panel:['DC+','DC-','RD+','RD-','DATA-A','DATA-B','IN1','COM1','IN2','COM2','CMD+','CMD-'],reader:['P+','P-','DATA-A','DATA-B'],supply:['P+','P-'],exit:['A','B'],contact:['A','B'],lock:['CMD+','CMD-'],gate:['CMD+','CMD-'],sensor:['A','B']};
const roles={'DC+':'Sanal besleme +','DC-':'Sanal besleme −','RD+':'Okuyucu besleme +','RD-':'Okuyucu besleme −','P+':'Besleme +','P-':'Besleme −','DATA-A':'Soyut veri ucu A','DATA-B':'Soyut veri ucu B','IN1':'Sanal giriş 1','COM1':'Giriş 1 dönüşü','IN2':'Sanal giriş 2','COM2':'Giriş 2 dönüşü','CMD+':'Soyut komut +','CMD-':'Soyut komut −',A:'Sanal giriş kontağı A',B:'Sanal giriş kontağı B'};
const schema='dts-access-1',kinds=['door','turnstile'];
const types=kind=>kind==='door'?['panel','supply','reader','exit','contact','lock']:['panel','supply','reader','sensor','gate'];
const pairs=kind=>[['panel:DC+','supply:P+'],['panel:DC-','supply:P-'],['panel:RD+','reader:P+'],['panel:RD-','reader:P-'],['panel:DATA-A','reader:DATA-A'],['panel:DATA-B','reader:DATA-B'],['panel:IN1',kind==='door'?'exit:A':'sensor:A'],['panel:COM1',kind==='door'?'exit:B':'sensor:B'],['panel:IN2',kind==='door'?'contact:A':'gate:FB-A'],['panel:COM2',kind==='door'?'contact:B':'gate:FB-B'],['panel:CMD+',kind==='door'?'lock:CMD+':'gate:CMD+'],['panel:CMD-',kind==='door'?'lock:CMD-':'gate:CMD-']];
const devicePorts=id=>[...ports[id],...(id==='gate'?['FB-A','FB-B']:[])];const key=(a,b)=>[a,b].sort().join('|');const strict=(v,ks)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join('|')===ks.slice().sort().join('|');
function create(kind='door', project=null){
 if(!kinds.includes(kind))throw Error('Bilinmeyen proje türü');
 const expected=pairs(kind),wanted=new Set(expected.map(w=>key(...w))),allowed=types(kind);let devices=['panel'],wires=[],enabled=true,permission=false,doorOpen=false,openedAt=null,held=false,authorizedOpen=false,deadline=null,time=0,count=0,events=[];
 const record=(code)=>{events.push({time,code});if(events.length>100)events.shift();};
 const clear=()=>{permission=false;deadline=null;};
 const endpoint=x=>typeof x==='string'&&devices.some(d=>devicePorts(d).some(p=>x===d+':'+p));
 const faults=()=>{const f=[];if(!enabled)f.push({code:'POWER_OFF'});for(const d of allowed)if(!devices.includes(d))f.push({code:'MISSING_DEVICE',device:d});const have=new Set(wires.map(w=>w.id));for(const [a,b] of expected)if(!have.has(key(a,b)))f.push({code:'MISSING_WIRE',a,b});for(const w of wires)if(!wanted.has(w.id))f.push({code:'WRONG_WIRE',a:w.a,b:w.b});return f;};
 const isReady=()=>faults().length===0;
 const change=()=>{clear();authorizedOpen=false;record('CIRCUIT_CHANGED');};
 const grant=()=>{if(!isReady()||permission||doorOpen){record('DENIED');return false;}permission=true;deadline=time+5000;record('GRANTED');return true;};
 const api={
  add(id){if(!allowed.includes(id)||devices.includes(id))throw Error('Geçersiz veya yinelenen cihaz');devices.push(id);change();},
  remove(id){if(id==='panel'||!devices.includes(id))throw Error('Cihaz kaldırılamaz');devices=devices.filter(d=>d!==id);wires=wires.filter(w=>![w.a,w.b].some(x=>x.startsWith(id+':')));change();},
  connect(a,b){if(!endpoint(a)||!endpoint(b)||a===b||a.split(':')[0]===b.split(':')[0])throw Error('Geçersiz uç çifti');const id=key(a,b);if(wires.some(w=>w.id===id)||wires.length>=64)throw Error('Yinelenen iletken veya sınır');wires.push({id,a,b});change();return id;},
  disconnect(id){if(!wires.some(w=>w.id===id))throw Error('İletken yok');wires=wires.filter(w=>w.id!==id);change();},
  power(on){if(typeof on!=='boolean')throw Error('Geçersiz güç');if(enabled!==on){enabled=on;clear();authorizedOpen=false;record(on?'POWER_ON':'POWER_OFF');}},
  present(card){if(card!=='student'){record('DENIED');return false;}return grant();},
  exit(){return kind==='door'?grant():false;},
  open(){if(kind!=='door'||doorOpen)return false;doorOpen=true;openedAt=time;held=false;authorizedOpen=isReady()&&permission;record(authorizedOpen?'OPEN':'FORCED');clear();return authorizedOpen;},
  close(){if(kind!=='door'||!doorOpen)return false;doorOpen=false;if(authorizedOpen&&isReady())count++;authorizedOpen=false;openedAt=null;held=false;clear();record('CLOSED');return true;},
  pass(){if(kind!=='turnstile'||!isReady()||!permission){record('DENIED');return false;}clear();count++;record('PASSAGE');return true;},
  tick(ms){if(!Number.isSafeInteger(ms)||ms<0||ms>3600000||time>Number.MAX_SAFE_INTEGER-ms)throw Error('Geçersiz sanal zaman');const end=time+ms;if(deadline!==null&&deadline<=end){time=deadline;clear();record('EXPIRED');}if(doorOpen&&!held&&openedAt+10000<=end){time=Math.max(time,openedAt+10000);held=true;record('HELD');}time=end;},
  snapshot(){const f=faults();return {kind,devices:devices.map(id=>({id,label:labels[id],ports:devicePorts(id).map(p=>({id:p,role:roles[p]||'Sanal geçiş geri bildirimi'}))})),wires:wires.map(w=>({...w})),faults:f,ready:!f.length,power:enabled,permission,doorOpen,time,count,events:events.map(e=>({...e})),deadline};},
  export(){return {schema,kind,devices:devices.slice(),wires:wires.map(w=>[w.a,w.b])};}
 };if(project){for(const d of project.devices.slice(1))api.add(d);for(const w of project.wires){if(!Array.isArray(w)||w.length!==2)throw Error('Geçersiz iletken');api.connect(...w);}events=[];}return Object.freeze(api);
}
function training(kind='door'){const m=create(kind);for(const d of types(kind).slice(1))m.add(d);for(const w of pairs(kind))m.connect(...w);return load(JSON.stringify(m.export()));}
function load(raw){if(typeof raw!=='string'||raw.length>100000)throw Error('Geçersiz dosya boyutu');const p=JSON.parse(raw);if(!strict(p,['schema','kind','devices','wires'])||p.schema!==schema||!kinds.includes(p.kind)||!Array.isArray(p.devices)||!Array.isArray(p.wires)||p.devices[0]!=='panel'||p.devices.length>6||p.wires.length>64||new Set(p.devices).size!==p.devices.length)throw Error('Geçersiz proje');return create(p.kind,p);}
return Object.freeze({create:kind=>create(kind),training,load,available:kind=>types(kind).slice(1).map(id=>({id,label:labels[id]})),schema});
});
