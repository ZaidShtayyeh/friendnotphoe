// Regression: a zoomed or rotated card must never strand its navigation off-screen.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {webkit,chromium}=require('/Users/zaidshtayyeh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=process.cwd(),out=path.join(root,'output/qa/card-viewer-2026-12-01');fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const server=http.createServer((req,res)=>{try{let p=path.join(root,new URL(req.url,'http://localhost').pathname);if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(fs.readFileSync(p));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=process.env.FNP_VIEWER_TEST_URL||'http://127.0.0.1:'+server.address().port;
const report=[];
try{for(const [name,engine] of [['webkit',webkit],['chromium',chromium]]){
 const browser=await engine.launch({headless:true,...(name==='chromium'?{channel:'chrome'}:{})});
 try{
  const page=await browser.newPage({viewport:{width:390,height:760},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  await page.addInitScript(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{window.__shared=true;}});});
  const ready=()=>page.waitForSelector('#detail-image[aria-busy=false] img');
  async function fits(selectors,viewport=false){
   const state=await page.evaluate(({selectors,viewport})=>{
    const v=visualViewport,box=viewport?{x:v.offsetLeft,y:v.offsetTop,w:v.width,h:v.height}:{x:0,y:0,w:innerWidth,h:innerHeight};
    return {box,items:selectors.map(selector=>{const r=document.querySelector(selector).getBoundingClientRect();return{selector,x:r.x,y:r.y,w:r.width,h:r.height};})};
   },{selectors,viewport});
   for(const r of state.items){const b=state.box;assert.ok(r.w>0&&r.h>0&&r.x>=b.x-1&&r.y>=b.y-1&&r.x+r.w<=b.x+b.w+1&&r.y+r.h<=b.y+b.h+1,JSON.stringify({engine:name,...state}));}
   return state;
  }
  await page.goto(origin+'/something-smells-fishy/');await ready();
  for(const size of [{width:390,height:760},{width:844,height:390},{width:320,height:568},{width:430,height:932}]){
   await page.setViewportSize(size);
   await fits(['#detail-image img','#card-dialog .dialog-close','#share-card','#maps-card']);
   const b=await page.locator('#detail-image img').boundingBox();assert.ok(Math.abs(b.height/b.width-1.4)<.005);
  }
  await page.setViewportSize({width:390,height:760});
  await page.screenshot({path:path.join(out,name+'-phone.png')});
  await page.locator('#maps-card').click();await fits(['#maps-dialog','#maps-cancel']);await page.locator('#maps-cancel').click();
  await page.locator('#share-card').click();assert.equal(await page.evaluate(()=>window.__shared),true);
  await page.locator('#card-dialog .dialog-close').click();await page.waitForURL(origin+'/#explore');
  await page.locator('[data-card="124"]').click();await ready();
  await page.goBack();await page.waitForSelector('#card-dialog',{state:'hidden'});
  await page.goForward();await ready();await page.reload();await ready();
  // The existing hold and swipe gestures still work at normal zoom.
  let b=await page.locator('#detail-image img').boundingBox();
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();
  await page.waitForSelector('#maps-dialog[open]');await page.mouse.up();await page.locator('#maps-cancel').click();
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2+130,{steps:5});await page.mouse.up();await page.waitForSelector('#card-dialog',{state:'hidden'});
  await page.waitForURL(origin+'/#explore');
  await page.goto(origin+'/warios-beef-and-pork/');await ready();await fits(['#detail-image img','#detail-credit','#card-dialog .dialog-close','#share-card','#maps-card']);
  if(name==='chromium'){
   const session=await page.context().newCDPSession(page);
   // CDP touch coordinates use the visible viewport, unlike DOM bounding rects.
   async function tapVisible(selector){
    const point=await page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect(),v=visualViewport;return{x:r.x+r.width/2-v.offsetLeft,y:r.y+r.height/2-v.offsetTop};});
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }
   for(const scale of [2,3]){
    await session.send('Emulation.setPageScaleFactor',{pageScaleFactor:scale});
    await page.waitForFunction(scale=>{
     const d=document.querySelector('#card-dialog');
     return d.dataset.zoomed==='true'&&Math.abs(Number(d.style.getPropertyValue('--control-scale'))-1/scale)<.001;
    },scale);
    await fits(['#card-dialog .dialog-close','#share-card','#maps-card'],true);
    assert.equal(await page.locator('#detail-image img').evaluate(e=>getComputedStyle(e).touchAction),'auto');
    await session.send('Input.synthesizeScrollGesture',{x:60,y:100,xDistance:-40,yDistance:-50,gestureSourceType:'touch'});
    await page.waitForFunction(()=>{const d=document.querySelector('#card-dialog'),v=visualViewport;return (v.offsetLeft>0||v.offsetTop>0)&&Math.abs(parseFloat(d.style.getPropertyValue('--visible-left'))-v.offsetLeft)<.5&&Math.abs(parseFloat(d.style.getPropertyValue('--visible-top'))-v.offsetTop)<.5;});
    await fits(['#card-dialog .dialog-close','#share-card','#maps-card'],true);
    await tapVisible('#maps-card');await page.waitForSelector('#maps-dialog[open]');
    await fits(['#maps-dialog','#maps-cancel'],true);await tapVisible('#maps-cancel');await page.waitForSelector('#maps-dialog',{state:'hidden'});
   }
   await page.screenshot({path:path.join(out,'zoom-controls.png')});
   await tapVisible('#card-dialog .dialog-close');await page.waitForURL(origin+'/#explore');
   await session.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
   await page.goto(origin+'/something-smells-fishy/');await ready();
   assert.equal(await page.locator('#card-dialog').getAttribute('data-zoomed'),'false');
  }
  assert.deepEqual(errors,[]);report.push({engine:name,portrait:true,landscape:true,smallPhone:true,credit:true,close:true,history:true,share:true,maps:true,hold:true,swipe:true,zoom:name==='chromium'?'2x and 3x with native touch panning, reachable controls and maps': 'native viewport sizing',errors});
 }finally{await browser.close();}
}}finally{server.close();}
fs.writeFileSync(path.join(out,process.env.FNP_VIEWER_TEST_URL?'live-checks.json':'checks.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
