'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const dir=__dirname,out=path.join(dir,'product');
const parts=["6e826046759fa8ed98d22a19562ae2ebcb45526c","0408ef132d9cf75d28166a57944be949674aa1e5","aa106c3fbd47a73ca19eca20f0791ac351c3cd39","e433d780d42a400dcc1e83b84d0ae77b068c30b7","3a96c8da9c91d9396f07ee2c92c576f02b9cd7be","7e60356fa3de8307850e766362fd50f6388a4b31","b15af86c5a0349bbb102a98067623530718e28ad","05c63f6df6ee33f87fe9bdeb9fdfb3705f605e42","311b988bf7581764e35b6c7970fe35519474afd5","090c96f7ce956efb74228f6134b2dfbd962f40e6","db77a899e1d75953a2864e3343a7c258321d1f11","15aea4cba4ed30779d89ff16f3874bc676ef914b","ebb6256b329de9a4af55c4fcf0da2e36e339c5f1","1773e5d69a5d7278985237121300a0ab49578255","f4e500112617439bbf14b0869705daca7c859953","244320283fdd9586a131afd06967daf67eaf3e01","5331defe01deb326d5b10a317df04f7c09d3971e"];
let encoded='';
for(let i=0;i<parts.length;i++){
 const b=fs.readFileSync(path.join(dir,'parts',String(i).padStart(2,'0')+'.b64'));
 const blob=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
 assert.equal(blob,parts[i]);encoded+=b.toString('ascii');
}
assert.equal(encoded.length,4363768);
const html=zlib.gunzipSync(Buffer.from(encoded,'base64'));
assert.equal(html.length,5046656);
assert.equal(hash(html),'15275be1ab855fd477f48eabb47578ecb6e71af435541c724e6cadab415dfcad');
const bat=Buffer.from('@echo off\r\nstart "" "%~dp0index.html"\r\n','ascii');
assert.equal(bat.length,39);assert.equal(crypto.createHash('sha1').update('blob '+bat.length+'\0').update(bat).digest('hex'),'39739361e8a480e8798c7ce901439daff32ae7bb');
fs.mkdirSync(out,{recursive:true});fs.mkdirSync(path.join(dir,'evidence'),{recursive:true});
fs.writeFileSync(path.join(out,'index.html'),html);fs.writeFileSync(path.join(out,'BASLAT.bat'),bat);
fs.writeFileSync(path.join(dir,'evidence','restore.json'),JSON.stringify({parts:17,bytes:html.length,sha256:hash(html),launcherSha256:hash(bat),platform:process.platform},null,2));
console.log('Exact current K4 restored:',hash(html));
