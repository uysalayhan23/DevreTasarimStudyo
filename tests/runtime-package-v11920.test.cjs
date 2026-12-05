const test=require('node:test');
const assert=require('node:assert/strict');
const cp=require('node:child_process');

function manifest(){
  // Windows Python Launcher (py -3) is preferred over the python3 Store alias.
  const candidates=process.platform==='win32'
    ? [['py',['-3']],['python',[]],['python3',[]]]
    : [['python3',[]],['python',[]]];
  for(const [executable,prefix] of candidates){
    try{
      const text=cp.execFileSync(executable,[...prefix,'scripts/package.py','--list'],{encoding:'utf8',maxBuffer:8*1024*1024});
      return JSON.parse(text);
    }catch(error){
      if(error.code==='ENOENT'||/Python bulunamad|Python was not found/i.test(String(error.stderr||error.message)))continue;
      throw error;
    }
  }
  throw Error('Python 3 bulunamadı. Windows için py -3 veya python; diğer sistemlerde python3 gereklidir.');
}

// Independent runtime inventory: do not infer safety from a fixed file count.
const fs=require('node:fs');
const path=require('node:path');
const runtimeRoots=new Set(['dist','Ornekler','Kaydedilen_Projeler','third_party']);
const runtimeFiles=new Set([
  'BASLAT.bat','BASLAT.html','KISAYOL_OLUSTUR.bat','KULLANIM.txt','README.md',
  'ACS800_KILAVUZU.md','V20_KILAVUZU.md','YENILIKLER_v1.19.0.md',
  'Belgeler/ABB_ACS800_FW_RevL.pdf','Belgeler/ABB_ACS800_HW_RevF.pdf'
]);
const excludedDirs=new Set(['.git','build','node_modules','__pycache__']);
const excludedFiles=new Set(['.DS_Store','Thumbs.db','Desktop.ini','.env']);
function isRuntimePath(name){
  if(typeof name!=='string'||!name||name.includes('\\')||name.includes('\0')||/^[A-Za-z]:/.test(name))return false;
  const parts=name.split('/'),last=parts.at(-1);
  if(parts.some(p=>!p||p==='.'||p==='..'||excludedDirs.has(p)))return false;
  if(excludedFiles.has(last)||last.startsWith('.env.')||last.endsWith('.pyc'))return false;
  return runtimeFiles.has(name)||(parts.length>1&&runtimeRoots.has(parts[0]));
}
function expectedRuntimeInventory(){
  const root=process.cwd();
  let names;
  if(fs.existsSync(path.join(root,'.git'))){
    names=cp.execFileSync('git',['ls-files','-z','--cached'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}).split('\0').filter(Boolean);
  }else{
    names=[...runtimeFiles].filter(n=>fs.existsSync(path.join(root,n)));
    function walk(dir){
      for(const entry of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
        const name=dir+'/'+entry.name;
        if(excludedDirs.has(entry.name))continue;
        if(entry.isDirectory())walk(name);
        else if(entry.isFile()||entry.isSymbolicLink())names.push(name);
      }
    }
    for(const dir of runtimeRoots){if(fs.existsSync(path.join(root,dir)))walk(dir);}
  }
  const expected=[...new Set(names.filter(isRuntimePath))].sort();
  const realRoot=fs.realpathSync(root);
  for(const name of expected){
    const local=path.join(root,name),st=fs.lstatSync(local);
    assert.ok(st.isFile()&&!st.isSymbolicLink(),`not a regular runtime file: ${name}`);
    const relative=path.relative(realRoot,fs.realpathSync(local));
    assert.ok(relative&&!path.isAbsolute(relative)&&relative!=='..'&&!relative.startsWith('..'+path.sep),`outside root: ${name}`);
  }
  return expected;
}
function validateInventory(m,expected){
  assert.equal(m.profile,'runtime-allowlist-v1');
  assert.ok(Array.isArray(m.entries));
  assert.equal(m.files,m.entries.length,'manifest count mismatch');
  assert.ok(m.entries.length>0,'empty runtime inventory');
  assert.equal(new Set(m.entries).size,m.entries.length,'duplicate runtime path');
  for(const name of m.entries)assert.ok(isRuntimePath(name),`unsafe runtime path: ${name}`);
  assert.deepEqual([...m.entries].sort(),expected,'runtime inventory differs from actual allowed source paths');
}

test('WP-019 Windows runtime package uses an explicit end-user allowlist',()=>{
  const m=manifest(),entries=m.entries;
  assert.equal(m.profile,'runtime-allowlist-v1');
  const expected=expectedRuntimeInventory();
  validateInventory(m,expected);
  // Verify the boundary, not a guessed maximum file count.
  const bad=entries=>({...m,files:entries.length,entries});
  assert.throws(()=>validateInventory({...m,files:m.files+1},expected));
  assert.throws(()=>validateInventory(bad([...entries,entries[0]]),expected));
  assert.throws(()=>validateInventory(bad(entries.slice(1)),expected));
  for(const injected of ['tests/injected.cjs','dist/../tests/injected.cjs','dist//x.js','/dist/x.js','C:/dist/x.js','dist\\x.js','dist/.env.local','dist/node_modules/injected.js','dist/__pycache__/x.pyc','dist/not-in-source.js']){
    assert.throws(()=>validateInventory(bad([...entries,injected]),expected),undefined,injected);
  }
  for(const required of [
    'BASLAT.bat','BASLAT.html','KISAYOL_OLUSTUR.bat','KULLANIM.txt','README.md',
    'dist/index.html','dist/app.js','dist/library.js','dist/materials-v113.js','dist/materials-v115.js','dist/assets/dts-shortcut.ico',
    'dist/assets/products/siemens-5sl6116-7-user-front-v11920.webp','dist/assets/products/omron-my-relay-v11920.webp',
    'Ornekler/K1_S2_Muhurleme.odsdevre',
    'Kaydedilen_Projeler/01_Kumanda_Muhurleme.odsdevre',
    'third_party/arduino/LICENSE-LGPL-2.1.txt',
    'Belgeler/ABB_ACS800_FW_RevL.pdf','Belgeler/ABB_ACS800_HW_RevF.pdf'
  ])assert.ok(entries.includes(required),required);
});

test('WP-019 runtime package excludes developer, CI and historical audit payload',()=>{
  const entries=manifest().entries;
  for(const prefix of ['tests/','scripts/','tools/','docs/','.github/']){
    assert.equal(entries.some(x=>x.startsWith(prefix)),false,prefix);
  }
  for(const file of [
    'AGENTS.md','DOGRULAMA_v1.18.0.json','DOSYA_LISTESI_v1.18.0.json',
    'V1.19.20_MASTER_QUALITY_AGENT_PROGRAM_LOCKED.md',
    'Belgeler/v1.18_referanslar/kutuphane_onizleme.png'
  ])assert.equal(entries.includes(file),false,file);
});

test('WP-019 package manifest contains only documented runtime roots',()=>{
  const entries=manifest().entries;
  const exact=new Set([
    'BASLAT.bat','BASLAT.html','KISAYOL_OLUSTUR.bat','KULLANIM.txt','README.md',
    'ACS800_KILAVUZU.md','V20_KILAVUZU.md','YENILIKLER_v1.19.0.md',
    'Belgeler/ABB_ACS800_FW_RevL.pdf','Belgeler/ABB_ACS800_HW_RevF.pdf'
  ]);
  const prefixes=['dist/','Ornekler/','Kaydedilen_Projeler/','third_party/'];
  for(const path of entries)assert.ok(exact.has(path)||prefixes.some(p=>path.startsWith(p)),path);
});
