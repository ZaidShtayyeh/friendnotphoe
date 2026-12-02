const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
let sharp;try{sharp=require('sharp');}catch{sharp=require('/Users/zaidshtayyeh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');}
const root=path.resolve(__dirname,'..');
const surface=sharp(path.join(root,'assets/card-finish-v1/front-surface.svg')).ensureAlpha().raw().toBuffer();
test('paper texture stays inside the notched panel and protects the photo and complete badge',async()=>{
 const a=await surface;
 const alpha=(x,y)=>a[(y*1500+x)*4+3];
 const transparent=(x0,y0,x1,y1)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)assert.equal(alpha(x,y),0,`${x},${y}`);};
 // Outer bevel / frame: texture must not leak back onto these strips.
 transparent(0,0,1500,118);transparent(0,1983,1500,2100);transparent(0,0,118,2100);transparent(1383,0,1500,2100);
 for(const [x,y] of [[123,123],[1377,123],[123,1977],[1377,1977]])assert.equal(alpha(x,y),0,'corner notch');
 transparent(176,246,1324,996);
 // Radius 44 source circle after the approved body transform and +10 header shift.
 const cx=1337*223/234+1375/39,cy=131*329/340+1155/34+10;
 const rx=44*223/234,ry=44*329/340;
 for(let y=125;y<217;y++)for(let x=1263;x<1356;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)assert.equal(alpha(x,y),0,'badge texture');
 // Symmetric breathing room: the old oversized, offset empty halo must be gone.
 for(const [x,y] of [[1261,171],[1358,171],[1309,123],[1268,206]])assert.ok(alpha(x,y)>0,`paper around badge ${x},${y}`);
 assert.ok(alpha(500,1200)>0,'the approved fine texture remains on the face');
});
test('surface leaves the visible photo and type glyph unchanged across all three families',async()=>{
 const overlay=await sharp(path.join(root,'assets/card-finish-v1/front-surface.svg')).png().toBuffer();
 for(const key of ['penny','il-lago','cervos','warios-beef-and-pork']){
  const input=fs.readFileSync(path.join(root,'assets/cards-finish-v12',key+'.webp'));
  const before=await sharp(input).ensureAlpha().raw().toBuffer();
  const after=await sharp(input).composite([{input:overlay,blend:'multiply'}]).ensureAlpha().raw().toBuffer();
  for(const [x0,y0,x1,y1] of [[176,246,1324,996],[1282,145,1337,197]]){
   for(let y=y0;y<y1;y++)assert.deepEqual(after.subarray((y*1500+x0)*4,(y*1500+x1)*4),before.subarray((y*1500+x0)*4,(y*1500+x1)*4),key+' protected row '+y);
  }
 }
});
