import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require('/Users/zaidshtayyeh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=process.cwd(),out=path.join(root,'output/clean-urls-2026-11-29');fs.mkdirSync(out,{recursive:true});
const entries=JSON.parse(fs.readFileSync('assets/site-v3/page-routes.json','utf8'));
const ctx={window:{}};vm.runInNewContext(fs.readFileSync('assets/site-v3/data.js','utf8'),ctx);
const {cards,posts}=ctx.window.FNP_DATA;
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.ttf':'font/ttf','.woff2':'font/woff2'};
let server;
if(!process.env.FNP_ROUTE_TEST_URL){
 server=http.createServer((req,res)=>{try{
  const url=new URL(req.url,'http://localhost');let file=path.join(root,decodeURIComponent(url.pathname));
  if(!file.startsWith(root+path.sep)&&file!==root)throw Error();
  if(fs.statSync(file).isDirectory()){
   if(!url.pathname.endsWith('/')){res.writeHead(301,{Location:url.pathname+'/'+url.search});res.end();return;}
   file=path.join(file,'index.html');
  }
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));
 }catch{res.writeHead(404);res.end('Not found');}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
}
const origin=process.env.FNP_ROUTE_TEST_URL||`http://127.0.0.1:${server.address().port}`;
let activePage;
const browser=await chromium.launch({headless:true,channel:'chrome'}),errors=[],missing=[];
try{
 const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'});activePage=page;
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
 // Verify actual static entry points, including old paths, without a 404 fallback.
 for(let i=0;i<entries.length;i+=8)await Promise.all(entries.slice(i,i+8).map(async entry=>{
  const response=await page.request.get(origin+entry.path);assert.equal(response.status(),200,entry.path);
  assert.ok((await response.text()).includes('href="https://friendnotphoe.com'+entry.path+'"'));
  if(entry.kind==='card')assert.equal((await page.request.get(origin+'/cards'+entry.path)).status(),200);
 }));
 const cardReady=async(id)=>{
  await page.waitForFunction(id=>{const d=document.querySelector('#card-dialog');return d?.open&&d.dataset.cardId===String(id)&&!!document.querySelector('#detail-image img');},id);
 };
 await page.goto(origin+'/mary-os/');await cardReady(125);assert.equal(page.url(),origin+'/mary-os/');
 assert.equal(await page.locator('#detail-image img').evaluate(el=>new URL(el.src).pathname.startsWith('/assets/')),true);
 await page.reload();await cardReady(125);assert.equal(page.url(),origin+'/mary-os/');
 await page.keyboard.press('Escape');await page.waitForURL(origin+'/#explore');
 await page.goto(origin+'/cards/mary-os/?v=old');await cardReady(125);assert.equal(page.url(),origin+'/mary-os/');
 await page.goto(origin+'/#card/something-smells-fishy');await cardReady(124);assert.equal(page.url(),origin+'/something-smells-fishy/');
 await page.goto(origin+'/mary-os');await cardReady(125);assert.equal(page.url(),origin+'/mary-os/');
 await page.goto(origin+'/mary-os/index.html');await cardReady(125);assert.equal(page.url(),origin+'/mary-os/');

 for(const post of posts){
  const entry=entries.find(e=>e.kind==='article'&&e.id===post.id);
  await page.goto(origin+'/#post-'+post.id);await page.waitForURL(origin+entry.path);
  assert.equal(await page.locator('#article-title').innerText(),post.title);
  assert.equal(await page.locator('#article-page').isVisible(),true);
  await page.reload();assert.equal(page.url(),origin+entry.path);assert.equal(await page.locator('#article-title').innerText(),post.title);
 }
 await page.goto(origin+'/from-a-friend-to-infinity/');
 const frame=page.frameLocator('#article-infinity-frame');await frame.locator('[data-ready=true]').waitFor();
 await frame.getByRole('button',{name:'Swap planets',exact:true}).click();
 assert.equal(await frame.locator('#fnp-planet-swap').evaluate(el=>el.readState().mix),1);
 assert.equal(await page.locator('#article-infinity').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(3, 7, 17)');
 await page.locator('.article-back').click();await page.waitForURL(origin+'/#adventures');
 await page.locator('.journal-scroll').click();await page.locator('#open-story').click();await page.waitForURL(origin+'/from-a-friend-to-infinity/');
 await page.goBack();await page.waitForURL(origin+'/#adventures');assert.equal(await page.locator('#adventures-page').isVisible(),true);
 await page.goForward();await page.waitForURL(origin+'/from-a-friend-to-infinity/');assert.equal(await page.locator('#article-page').isVisible(),true);
 await page.locator('.article-back').click();await page.locator('.story-read').click();await page.waitForURL(origin+'/for-us-amongst-friends/');

 // Opening cards updates the address without losing filters or back/forward behavior.
 await page.goto(origin+'/?city=NYC&sort=name#explore');
 const first=page.locator('#cards .card-button').first();const firstPath=await first.getAttribute('href'),firstId=Number(await first.getAttribute('data-card'));
 const collectionURL=page.url();await first.click();await cardReady(firstId);assert.equal(page.url(),origin+firstPath);
 await page.keyboard.press('ArrowRight');await page.waitForFunction(id=>document.querySelector('#card-dialog').dataset.cardId!==String(id),firstId);
 const nextURL=page.url(),nextId=Number(await page.locator('#card-dialog').getAttribute('data-card-id'));await cardReady(nextId);
 assert.notEqual(nextURL,origin+firstPath);
 await page.goBack();await page.waitForURL(collectionURL);assert.equal(await page.locator('#card-dialog').isVisible(),false);
 assert.equal(await page.locator('#sort').inputValue(),'name');
 await page.goForward();await cardReady(nextId);assert.equal(page.url(),nextURL);
 await page.keyboard.press('Escape');await page.waitForURL(collectionURL);
 await page.locator('#cards .card-button').first().click();await cardReady(firstId);await page.reload();await cardReady(firstId);
 await page.keyboard.press('Escape');await page.waitForURL(collectionURL);

 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/from-a-friend-to-infinity/');await frame.locator('[data-ready=true]').waitFor();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:path.join(out,'article-mobile.png')});
 await page.goto(origin+'/mary-os/');await cardReady(125);await page.screenshot({path:path.join(out,'card-mobile.png')});
 await page.keyboard.press('Escape');await page.waitForURL(origin+'/#explore');
 await page.locator('.hologram').click();await page.waitForURL(origin+'/#home');assert.equal(await page.locator('#home-page').isVisible(),true);
 const crawler=await browser.newPage({javaScriptEnabled:false});
 await crawler.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await crawler.goto(origin+'/from-a-friend-to-infinity/');assert.equal(await crawler.locator('#article-title').innerText(),'From a Friend to Infinity');
 assert.equal(await crawler.locator('#article-page').isVisible(),true);assert.ok((await crawler.locator('#article-body').innerText()).includes('DM me for it...'));
 assert.equal(await crawler.locator('meta[property="og:type"]').getAttribute('content'),'article');
 await crawler.goto(origin+'/mary-os/');assert.equal(await crawler.locator('.static-card h1').innerText(),'Mary O’s');
 assert.equal(await crawler.locator('link[rel=canonical]').getAttribute('href'),'https://friendnotphoe.com/mary-os/');
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 const result={origin,pages:entries.length,legacyCardPages:cards.length,refresh:true,oldHashes:true,cardHistory:true,articleHistory:true,filters:true,mobile:true,planetSwap:true,crawlerContent:true,errors,missing};
 fs.writeFileSync(path.join(out,process.env.FNP_ROUTE_TEST_URL?'live-verification.json':'verification.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}catch(error){console.error(JSON.stringify({url:activePage?.url(),errors,missing,state:await activePage?.evaluate(()=>({history:history.state,dialog:document.querySelector('#card-dialog')?.outerHTML.slice(0,2000)})).catch(()=>null)}));throw error;}finally{await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
