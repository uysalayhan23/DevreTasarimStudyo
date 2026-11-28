'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');

test('DTS V3 desktop icon contains the requested six Windows image sizes',()=>{
  const icon=fs.readFileSync(path.join(root,'dist/assets/dts-shortcut.ico'));
  assert.equal(icon.readUInt16LE(0),0);
  assert.equal(icon.readUInt16LE(2),1);
  const count=icon.readUInt16LE(4),sizes=[];
  assert.equal(count,6);
  for(let i=0;i<count;i++){
    const offset=6+16*i;
    sizes.push(icon[offset]||256);
    assert.ok(icon.readUInt32LE(offset+8)>0,'each frame has image bytes');
    assert.ok(icon.readUInt32LE(offset+12)<icon.length,'image data is inside the icon');
  }
  assert.deepEqual(sizes,[256,128,64,48,32,16]);
  assert.equal(crypto.createHash('sha256').update(icon).digest('hex'),'3cb39f33bbdff0ad9fafed5a2a0863f8f6f7808f42227ff1562cef794910e87a');
});
test('DTS desktop shortcut uses existing offline launcher and new icon without auto-installing',()=>{
  const shortcut=read('KISAYOL_OLUSTUR.bat'),launcher=read('BASLAT.bat'),html=read('dist/index.html');
  assert.match(shortcut,/WScript\.Shell/);
  assert.match(shortcut,/\.CreateShortcut\(/);
  assert.match(shortcut,/DTS_SHORTCUT_TARGET=%~dp0BASLAT\.bat/);
  assert.match(shortcut,/DTS_SHORTCUT_ICON=%~dp0dist\\assets\\dts-shortcut\.ico/);
  assert.match(shortcut,/\.IconLocation=/);
  assert.doesNotMatch(launcher,/CreateShortcut|WScript\.Shell/);
  assert.match(html,/rel="icon"[^>]*href="assets\/dts-shortcut\.ico"/);
});
