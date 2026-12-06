const test=require('node:test');
const assert=require('node:assert/strict');
const cp=require('node:child_process');

// Supplement the delivered LAB inventory guard without modifying that shared file.
function contract(command){
  const candidates=process.platform==='win32'
    ? [['py',['-3']],['python',[]],['python3',[]]]
    : [['python3',[]],['python',[]]];
  for(const [executable,prefix] of candidates){
    try{
      return JSON.parse(cp.execFileSync(executable,[...prefix,'tests/runtime-package-contract.py',command],{
        encoding:'utf8',maxBuffer:8*1024*1024,env:{...process.env,PYTHONIOENCODING:'utf-8',PYTHONUTF8:'1'}
      }));
    }catch(error){
      if(error.code==='ENOENT'||/Python bulunamad|Python was not found/i.test(String(error.stderr||error.message)))continue;
      throw error;
    }
  }
  throw Error('Python 3 bulunamadı. Windows için py -3 veya python; diğer sistemlerde python3 gereklidir.');
}

test('WP-019 actual ZIP matches independent runtime inventory and source bytes',()=>{
  const result=contract('actual');
  assert.equal(result.files,contract('inventory').length);
  assert.equal(result.crc,'PASS');assert.equal(result.source_bytes,'PASS');assert.equal(result.report,'PASS');
  assert.match(result.sha256,/^[a-f0-9]{64}$/);
});
for(const [command,label] of [
  ['manifest','missing, extra, duplicate, unsorted and false-count manifest rejected'],
  ['paths','unsafe Windows paths and developer payload rejected'],
  ['zip-scope','missing, extra, duplicate, case-colliding and unsafe ZIP entries rejected'],
  ['zip-bytes','CRC-valid changed bytes and corrupted CRC rejected']
])test('WP-019 '+label,()=>assert.equal(contract(command).result,'PASS'));
