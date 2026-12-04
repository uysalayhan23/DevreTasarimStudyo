const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/security-intrusion-layout.js'),'utf8'),ctx);const api=ctx.window.DTSIntrusionLayout;
const P=(x,y)=>({x,y}), B=(left,top,right,bottom)=>({left,top,right,bottom}), bounds=B(0,0,300,200);
const route=(id,p,q,boxes=[],box=bounds)=>JSON.parse(JSON.stringify(api.routeWire(id,p,q,boxes,box)));
function orth(r,p,q){a.deepEqual(r.points[0],p);a.deepEqual(r.points.at(-1),q);for(let i=1;i<r.points.length;i++){const u=r.points[i-1],v=r.points[i];a.ok(u.x===v.x||u.y===v.y);a.ok(Number.isFinite(v.x)&&Number.isFinite(v.y));}}
function hits(u,v,b){return u.x===v.x?u.x>b.left&&u.x<b.right&&Math.max(u.y,v.y)>b.top&&Math.min(u.y,v.y)<b.bottom:u.y>b.top&&u.y<b.bottom&&Math.max(u.x,v.x)>b.left&&Math.min(u.x,v.x)<b.right}
function clear(r,boxes){for(let i=1;i<r.points.length;i++)for(const b of boxes)a.ok(!hits(r.points[i-1],r.points[i],b),'route enters unrelated equipment')}
test('separate wire geometry has exact endpoints and orthogonal segments',()=>{const p=P(20,30),q=P(260,150),r=route('w1',p,q);a.equal(r.blocked,false);orth(r,p,q)});
test('bounded obstacle detour avoids a card between terminals',()=>{const p=P(20,100),q=P(280,100),boxes=[B(110,60,190,140)],r=route('w2',p,q,boxes);a.equal(r.blocked,false);orth(r,p,q);clear(r,boxes);a.ok(r.points.some(p=>p.y<60||p.y>140))});
test('several obstacles permit a bounded corridor without crossing cards',()=>{const p=P(20,80),q=P(280,130),boxes=[B(70,50,120,155),B(180,45,230,160)],r=route('w3',p,q,boxes);a.equal(r.blocked,false);orth(r,p,q);clear(r,boxes)});
test('unavoidable crossing remains visible as blocked visual route',()=>{const p=P(20,100),q=P(280,100),r=route('w4',p,q,[B(130,0,170,200)]);a.equal(r.blocked,true);orth(r,p,q)});
test('overlapping unrelated device covering endpoint is explicitly blocked',()=>{const p=P(20,100),q=P(280,100),r=route('w5',p,q,[B(0,50,50,150)]);a.equal(r.blocked,true);orth(r,p,q)});
test('route independent of obstacle enumeration and unrelated wire count',()=>{const p=P(20,80),q=P(280,130),boxes=[B(70,50,120,155),B(180,45,230,160)];const r=route('w6',p,q,boxes);route('another',P(0,0),P(20,30),[]);a.deepEqual(route('w6',p,q,boxes.slice().reverse()),r)});
test('same wire color is stable regardless of other wire operations',()=>{const c=api.wireColor('w7');a.match(c,/^#[0-9a-f]{6}$/i);for(let i=0;i<160;i++)api.wireColor('w'+i);a.equal(api.wireColor('w7'),c)});
test('all route points stay inside the visual sheet including edge cases',()=>{for(const [p,q] of [[P(0,0),P(300,200)],[P(150,0),P(150,200)],[P(0,100),P(300,100)]]){const r=route('edge',p,q);orth(r,p,q);for(const v of r.points)a.ok(v.x>=0&&v.x<=300&&v.y>=0&&v.y<=200)}});
test('degenerate coincident terminals retain exact endpoint without NaN',()=>{const p=P(20,20),r=route('same',p,p);a.equal(r.blocked,false);orth(r,p,p)});
test('invalid coordinates or bounds are rejected instead of malformed SVG',()=>{a.equal(typeof api.routeWire,'function');for(const f of [()=>route('w',P(NaN,20),P(40,50)),()=>route('w',P(-1,20),P(40,50)),()=>route('w',P(10,20),P(40,50),[],B(30,0,10,20)),()=>route('w',P(10,20),P(40,50),[B(40,10,5,20)])])a.throws(f)});
