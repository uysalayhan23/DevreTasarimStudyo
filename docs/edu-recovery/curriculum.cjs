'use strict';
function validateCatalog(c){
 const e=[], grades=[9,10,11,12], books=new Map(), topics=new Map(), slots=new Set();
 if(!c||c.schemaVersion!==1||!Array.isArray(c.books)||!Array.isArray(c.topics))return ["INVALID_CATALOG"];
 for(const b of c.books){
  if(!b||typeof b.id!=="string"||!b.id||books.has(b.id)){e.push("BOOK_ID");continue}books.set(b.id,b);
  if(!grades.includes(b.grade)||!b.familyId||!b.title||!Number.isInteger(b.pages)||b.pages<1)e.push("BOOK_METADATA:"+b.id);
  if(!/^[a-f0-9]{64}$/.test(b.sha256||"")||!Number.isSafeInteger(b.bytes)||b.bytes<1)e.push("BOOK_BYTES:"+b.id);
  if(!["PENDING","ARCHIVED","ARCHIVE_BLOCKED"].includes(b.archiveStatus))e.push("ARCHIVE_STATUS:"+b.id);
  if(b.archiveStatus==="ARCHIVED"&&(!b.archivePath||!/^[a-f0-9]{40}$/.test(b.blobSha||"")||!b.rights||b.rights==="UNKNOWN"))e.push("ARCHIVE_EVIDENCE:"+b.id);
 }
 for(const t of c.topics){
  if(!t||typeof t.id!=="string"||!t.id||topics.has(t.id)){e.push("TOPIC_ID");continue}topics.set(t.id,t);
  const b=books.get(t.bookId);
  if(!b||t.grade!==b.grade||t.familyId!==b.familyId)e.push("TOPIC_BOOK:"+t.id);
  if(!t.title||!Array.isArray(t.order)||t.order.length!==3||!t.order.every(n=>Number.isInteger(n)&&n>0))e.push("TOPIC_ORDER:"+t.id);
  else {const key=t.bookId+":"+t.order.join(".");if(slots.has(key))e.push("DUPLICATE_ORDER:"+t.id);slots.add(key)}
  if(!b||!Number.isInteger(t.pageStart)||!Number.isInteger(t.pageEnd)||t.pageStart<1||t.pageEnd<t.pageStart||t.pageEnd>b.pages)e.push("TOPIC_PAGES:"+t.id);
  if(!Array.isArray(t.prerequisites)||new Set(t.prerequisites).size!==t.prerequisites.length)e.push("PREREQUISITES:"+t.id);
  if(!["NOT_STARTED","IN_PROGRESS","IMPLEMENTED","VERIFIED","DELIVERED","REVIEW","BLOCKED"].includes(t.status))e.push("TOPIC_STATUS:"+t.id);
  if(t.status==="DELIVERED"&&(!t.evidence||!t.evidence.source||!t.evidence.pedagogy||!t.evidence.cgi3d||!t.evidence.dashboard||!t.evidence.acceptance||!t.evidence.remoteReadback||!/^[a-f0-9]{40}$/.test(t.evidence.commit||"")))e.push("DELIVERY_EVIDENCE:"+t.id);
 }
 for(const t of topics.values())for(const p of Array.isArray(t.prerequisites)?t.prerequisites:[]){const q=topics.get(p);if(!q||q.grade>t.grade||p===t.id)e.push("PREREQUISITE_EDGE:"+t.id+":"+p)}
 const visiting=new Set(),visited=new Set();
 function visit(id){if(visiting.has(id)){e.push("PREREQUISITE_CYCLE:"+id);return}if(visited.has(id))return;visiting.add(id);const t=topics.get(id);for(const p of Array.isArray(t?.prerequisites)?t.prerequisites:[])if(topics.has(p))visit(p);visiting.delete(id);visited.add(id)}
 for(const id of topics.keys())visit(id);return e
}

function bookTopics(c,bookId){const e=validateCatalog(c);if(e.length)throw new Error(e.join(";"));return c.topics.filter(t=>t.bookId===bookId).slice().sort((a,b)=>a.order[0]-b.order[0]||a.order[1]-b.order[1]||a.order[2]-b.order[2])}

function courseGrades(c,familyId){const e=validateCatalog(c);if(e.length)throw new Error(e.join(";"));return [9,10,11,12].map(grade=>({grade,books:c.books.filter(b=>(Array.isArray(b.applicableGrades)?b.applicableGrades.includes(grade):b.grade===grade)&&b.familyId===familyId).map(b=>({book:b,topics:bookTopics(c,b.id)}))}))}
module.exports={validateCatalog,bookTopics,courseGrades};
