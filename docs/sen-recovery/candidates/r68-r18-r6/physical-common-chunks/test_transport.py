import unittest,tempfile,json,copy,hashlib
from pathlib import Path
from decode_chunk import decode,blob
from assemble import verify,run
ROOT=Path(__file__).parent
class Tests(unittest.TestCase):
 def fixture(self,root):
  entries=[]
  for name in ['simulation','app']:
   b=(name.encode()*4000)[:10000];d=root/name;d.mkdir();cs=[]
   for off in range(0,len(b),8192):
    part=b[off:off+8192];(d/f'{off:05d}.bin').write_bytes(part);cs.append({'offset':off,'bytes':len(part),'blob':blob(part)})
   entries.append({'path':f'dist/{name}.js','directory':name,'bytes':len(b),'mode':'100644','blob':blob(b),'chunks':cs})
  (root/'chunk-manifest.json').write_text(json.dumps({'files':entries}));return entries
 def test_actual_payloads(self):
  for n,t,h in [('simulation',2389,'458173ee061af32738b66d7f8949efe8fc4b5b55'),('app',3303,'24eade16b9e7310129a50aa61dce525d132041f3')]:
   p=ROOT/n/'00000.b64';self.assertEqual(decode(p.read_bytes(),t,8192,h),p.with_suffix('.bin').read_bytes())
 def test_corrupt_payload(self):
  b=(ROOT/'simulation/00000.b64').read_bytes();self.assertRaises(ValueError,decode,b,2389,8192,'0'*40)
 def test_truncated_payload(self):
  b=(ROOT/'simulation/00000.b64').read_bytes()[:100];self.assertRaises(ValueError,decode,b,2389,8192,'0'*40)
 def test_actual_missing(self):
  with tempfile.TemporaryDirectory() as t:
   out=Path(t)/'out';r=run(ROOT,out);self.assertEqual([len(x['missing']) for x in r],[17,27]);self.assertFalse(out.exists())
 def test_full_join(self):
  with tempfile.TemporaryDirectory() as t:
   p=Path(t);es=self.fixture(p);out=p/'out';r=run(p,out);self.assertTrue(all(x['complete'] for x in r));self.assertTrue(all(blob((out/x['path']).read_bytes())==x['blob'] for x in es))
 def test_missing_no_overwrite(self):
  with tempfile.TemporaryDirectory() as t:
   p=Path(t);self.fixture(p);(p/'app/08192.bin').unlink();out=p/'out';f=out/'dist/simulation.js';f.parent.mkdir(parents=True);f.write_bytes(b'preserve');self.assertFalse(run(p,out)[1]['complete']);self.assertEqual(f.read_bytes(),b'preserve')
 def test_wrong_order(self):
  with tempfile.TemporaryDirectory() as t:
   p=Path(t);e=self.fixture(p)[0];e['chunks'].reverse();self.assertRaises(ValueError,verify,p,e)
 def test_chunk_corruption(self):
  with tempfile.TemporaryDirectory() as t:
   p=Path(t);e=self.fixture(p)[0];f=p/'simulation/00000.bin';b=bytearray(f.read_bytes());b[0]^=1;f.write_bytes(b);self.assertRaises(ValueError,verify,p,e)
 def test_full_hash_mismatch(self):
  with tempfile.TemporaryDirectory() as t:
   p=Path(t);e=self.fixture(p)[0];e['blob']='0'*40;self.assertRaises(ValueError,verify,p,e)
 def test_path_escape(self):
  with tempfile.TemporaryDirectory() as t:
   p=Path(t);e=self.fixture(p)[0];e['path']='../bad';self.assertRaises(ValueError,verify,p,e)
if __name__=='__main__':unittest.main(verbosity=2)
