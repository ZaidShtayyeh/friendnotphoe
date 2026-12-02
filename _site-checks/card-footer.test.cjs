const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
let sharp;try{sharp=require('sharp')}catch{sharp=require('/Users/zaidshtayyeh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp')}
const root=path.resolve(__dirname,'..'),type=JSON.parse(fs.readFileSync(path.join(root,'_cards/sources/footer-serif-path.json'),'utf8'));
test('approved serif is the same outlined handle in all families and stays inside its reserved footer',async()=>{
 assert.equal(type.text,'@friend_not_phoe');assert.equal(type.font,'Georgia Bold');assert.equal(type.nativeInkWidth,140);assert.equal(type.ink,'#69011e');
 for(const color of ['blue','green','gold']){
  const svg=fs.readFileSync(path.join(root,'assets/card-finish-v1/footer-'+color+'.svg'));
  assert.ok(svg.toString().includes(type.path));assert.ok(svg.toString().includes(type.transform));assert.ok(!svg.toString().includes('<text'));
  const overlay=await sharp(svg).png().toBuffer(),pixels=await sharp(overlay).ensureAlpha().raw().toBuffer();
  let outside=0;for(let y=0;y<2100;y++)for(let x=0;x<1500;x++)if((y<2006||x<639||x>=861)&&pixels[(y*1500+x)*4+3]!==0)outside++;assert.equal(outside,0,'footer leaves its reserved area');
  const sources={blue:'penny',green:'il-lago',gold:'cervos'};
  const input=fs.readFileSync(path.join(root,'assets/cards-finish-v12',sources[color]+'.webp'));
  const before=await sharp(input).ensureAlpha().raw().toBuffer(),after=await sharp(input).composite([{input:overlay,blend:'over'}]).ensureAlpha().raw().toBuffer();
  let opaqueChanges=0,alphaChanges=0;for(let i=0;i<2006*1500*4;i+=4){if(before[i+3]===255&&(before[i]!==after[i]||before[i+1]!==after[i+1]||before[i+2]!==after[i+2]))opaqueChanges++;if(before[i+3]!==after[i+3])alphaChanges++;}assert.equal(opaqueChanges,0,'opaque card pixels outside footer');assert.equal(alphaChanges,0,'card silhouette');
  assert.equal(after.subarray(2006*1500*4).equals(before.subarray(2006*1500*4)),false,'new footer must be visible');
 }
});
