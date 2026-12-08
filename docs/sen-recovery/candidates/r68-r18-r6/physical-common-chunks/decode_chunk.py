import base64,hashlib,sys
from pathlib import Path

def blob(b):return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def decode(b64,tokens,size,expected):
 b=base64.b64decode(b''.join(b64.split()),validate=True);pos=0
 def read(n):
  nonlocal pos
  v=0
  for _ in range(n):
   if pos>=len(b)*8:raise ValueError('truncated payload')
   v=v*2+((b[pos//8]>>(7-pos%8))&1);pos+=1
  return v
 def table(n):
  ls=[read(4) for _ in range(n)];code=prev=0;t={}
  for l,i in sorted((l,i) for i,l in enumerate(ls) if l):
   code<<=l-prev
   if code>=1<<l:raise ValueError('invalid code lengths')
   t[l,code]=i;code+=1;prev=l
  return t
 def symbol(t):
  v=0
  for l in range(1,16):
   v=v*2+read(1)
   if (l,v) in t:return t[l,v]
  raise ValueError('invalid symbol')
 a=table(511);d=table(16);o=bytearray()
 for _ in range(tokens):
  x=symbol(a)
  if x<256:o.append(x)
  else:
   k=symbol(d);dist=(1<<k)+read(k)
   if not 0<dist<=len(o):raise ValueError('invalid distance')
   for _ in range(x-256+4):o.append(o[-dist])
  if len(o)>size:raise ValueError('overflow')
 if len(o)!=size or blob(o)!=expected:raise ValueError('length/blob mismatch')
 if len(b)*8-pos>7 or read(len(b)*8-pos)!=0:raise ValueError('noncanonical padding')
 return bytes(o)
if __name__=='__main__':
 p=Path(sys.argv[1]);o=decode(p.read_bytes(),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]);f=p.with_suffix('.bin');f.write_bytes(o);print(f,len(o),blob(o),hashlib.sha256(o).hexdigest())
