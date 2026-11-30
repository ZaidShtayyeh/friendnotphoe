const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),context={window:{}};
for(const file of ['assets/site-v3/data.js','assets/card-share/manifest.js'])vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),context);
const data=context.window.FNP_DATA,shares=context.window.FNP_CARD_SHARES;
const routes=require('../assets/site-v3/routes.js');
const entries=JSON.parse(fs.readFileSync(path.join(root,'assets/site-v3/page-routes.json'),'utf8'));
const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
const dependencies=html=>[...html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="(assets\/[^"]+)"/g)].map(m=>m[1]);

test('every published card and article has a unique real root page with current app assets',()=>{
 assert.equal(entries.length,data.cards.length+data.posts.length);
 assert.equal(new Set(entries.map(e=>e.path)).size,entries.length);
 for(const entry of entries){
  assert.match(entry.path,/^\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/);
  const html=fs.readFileSync(path.join(root,entry.path,'index.html'),'utf8');
  assert.ok(html.includes('<base href="/">'),entry.path);
  assert.ok(html.includes('<link rel="canonical" href="https://friendnotphoe.com'+entry.path+'">'),entry.path);
  assert.ok(html.includes('property="og:url" content="https://friendnotphoe.com'+entry.path+'"'),entry.path);
  assert.deepEqual(dependencies(html),dependencies(home),'Rebuild route pages after changing the homepage: '+entry.path);
  assert.ok(!html.includes('src="/assets/card-share/open.js'),'Canonical pages must stay at their own address');
  assert.ok(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('<loc>https://friendnotphoe.com'+entry.path+'</loc>'));
  if(entry.kind==='card'){
   assert.equal(shares[entry.id].url,'https://friendnotphoe.com'+entry.path);
   const legacy=fs.readFileSync(path.join(root,'cards',entry.path.slice(1),'index.html'),'utf8');
   assert.ok(legacy.includes('href="'+entry.path+'"'));
   assert.ok(legacy.includes('<link rel="canonical" href="'+shares[entry.id].url+'">'));
  }else{
   const post=data.posts.find(p=>p.id===entry.id);
   assert.ok(html.includes(post.content),'Article formatting must match source exactly');
   assert.ok(html.includes('<h1 id="article-title">'+post.title+'</h1>'));
   assert.ok(html.includes('property="og:type" content="article"'));
   assert.ok(!html.includes('id="article-page" class="page article-page" hidden'));
  }
 }
});

test('old article hashes and card links resolve to the same published item and canonical path',()=>{
 for(const card of data.cards){
  const canonical=routes.cardPath(card),slug=canonical.split('/')[1];
  for(const [pathname,hash] of [[canonical,''],[canonical.slice(0,-1),''],[canonical+'index.html',''],['/cards'+canonical,''],['/','#card/'+slug]]){
   const resolved=routes.resolve(pathname,hash,data);
   assert.equal(resolved.kind,'card');assert.equal(resolved.item.id,card.id);assert.equal(resolved.path,canonical);
  }
 }
 for(const post of data.posts){
  const canonical=routes.postPath(post);
  for(const [pathname,hash] of [[canonical,''],['/','#post-'+post.id]]){
   const resolved=routes.resolve(pathname,hash,data);
   assert.equal(resolved.kind,'article');assert.equal(resolved.item.id,post.id);assert.equal(resolved.path,canonical);
  }
 }
 assert.equal(routes.postPath(data.posts.find(p=>p.id===1)),'/from-a-friend-to-infinity/');
 assert.equal(routes.postPath(data.posts.find(p=>p.id===0)),'/for-us-amongst-friends/');
 assert.equal(routes.slug('Mary O’s'),'mary-os');
 assert.equal(routes.slug('Café & Bar'),'cafe-and-bar');
 assert.equal(routes.resolve('/missing-place/','',data),null);
 assert.equal(routes.resolve('/','\x23post-999',data),null);
 assert.equal(routes.resolve('/camino/','#adventures',data),null);
});
