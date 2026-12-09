'use strict';
const {validateCatalog,bookTopics,courseGrades}=require('./curriculum.cjs');
function runTests(){
 const empty={schemaVersion:1,books:[],topics:[]};
 const b={id:"fixture-9",grade:9,familyId:"fixture",title:"Synthetic fixture only",pages:10,sha256:"a".repeat(64),bytes:1,archiveStatus:"PENDING"},d={...b,id:"fixture-11",grade:11};
 const t={id:"a",bookId:b.id,grade:9,familyId:"fixture",title:"fixture A",order:[1,1,1],pageStart:1,pageEnd:2,prerequisites:[],status:"NOT_STARTED"},u={...t,id:"b",order:[1,2,1],prerequisites:["a"]},v={...t,id:"c",bookId:d.id,grade:11,prerequisites:["b"]};
 const c={schemaVersion:1,books:[b,d],topics:[v,u,t]};
 return [
 ["empty valid",validateCatalog(empty).length===0],
 ["valid progression",validateCatalog(c).length===0],
 ["book order",bookTopics(c,b.id).map(x=>x.id).join(",")==="a,b"],
 ["four grades",courseGrades(c,"fixture").map(x=>x.grade).join(",")==="9,10,11,12"],
 ["empty grade",courseGrades(c,"fixture")[3].books.length===0],
 ["wrong grade",validateCatalog({...c,topics:[{...t,grade:10}]}).some(e=>e.startsWith("TOPIC_BOOK"))],
 ["page bounds",validateCatalog({...c,topics:[{...t,pageEnd:11}]}).some(e=>e.startsWith("TOPIC_PAGES"))],
 ["duplicate slot",validateCatalog({...c,topics:[t,{...t,id:"x"}]}).some(e=>e.startsWith("DUPLICATE_ORDER"))],
 ["cycle",validateCatalog({...c,topics:[{...t,prerequisites:["b"]},u]}).some(e=>e.startsWith("PREREQUISITE_CYCLE"))],
 ["higher grade",validateCatalog({...c,topics:[{...t,prerequisites:["c"]},v]}).some(e=>e.startsWith("PREREQUISITE_EDGE"))],
 ["false delivery",validateCatalog({...c,topics:[{...t,status:"DELIVERED"}]}).some(e=>e.startsWith("DELIVERY_EVIDENCE"))],
 ["false archive",validateCatalog({...c,books:[{...b,archiveStatus:"ARCHIVED"}],topics:[]}).some(e=>e.startsWith("ARCHIVE_EVIDENCE"))]
 ].map(([name,pass])=>({name,pass}))
}
const results=runTests();for(const r of results)console.log((r.pass?'PASS ':'FAIL ')+r.name);if(results.some(r=>!r.pass))process.exitCode=1;
