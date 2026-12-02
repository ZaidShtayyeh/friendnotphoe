/* Retain the live site's share, map choice, long hold and swipe-to-dismiss. */
(() => {
const $=s=>document.querySelector(s),dialog=$('#card-dialog'),wrap=$('#detail-image'),maps=$('#maps-dialog');
const card=()=>window.FNP_DATA.cards.find(c=>c.id===Number(dialog.dataset.cardId));
const slug=c=>c.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const isAndroid=/Android/i.test(navigator.userAgent),isIOS=!isAndroid&&(/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
let shareFile=null,preparedId=null,shareRequest=0;
function prepare(){
 const c=card();if(!c||c.id===preparedId)return;
 preparedId=c.id;shareFile=null;const request=++shareRequest,asset=window.FNP_CARD_SHARES?.[c.id];
 $('#card-feedback').textContent='';
 // Pre-rendered opaque JPEGs avoid mobile canvas/filter differences and black transparent edges.
 if(!asset?.image){preparedId=null;return;}
 fetch(asset.image).then(response=>{if(!response.ok)throw Error('Card image unavailable');return response.blob();}).then(blob=>{
  if(request===shareRequest&&c.id===card()?.id&&blob.size&&blob.type.startsWith('image/'))shareFile=new File([blob],slug(c)+'.jpg',{type:'image/jpeg'});
 }).catch(()=>{if(request===shareRequest)preparedId=null;});
}
new MutationObserver(prepare).observe(dialog,{attributes:true,attributeFilter:['data-card-id','open']});
prepare(); // A direct card link can open before this deferred script attaches its observer.
$('#share-card').addEventListener('click',async()=>{const c=card();if(!c)return;const url=window.FNP_CARD_SHARES?.[c.id]?.url||'https://friendnotphoe.com'+window.FnpRoutes.cardPath(c),data={title:c.name,text:'Friend not Phoe x '+c.name,url};if(navigator.share){if(shareFile&&navigator.canShare?.({files:[shareFile]}))data.files=[shareFile];try{await navigator.share(data);return;}catch(e){if(e.name==='AbortError')return;if(data.files){try{await navigator.share({title:c.name,text:data.text,url});return;}catch(e){if(e.name==='AbortError')return;}}}}try{await navigator.clipboard.writeText(url);$('#card-feedback').textContent='Link copied — send it to a friend';}catch{const a=document.createElement('a');a.href=url;a.textContent=url;a.target='_blank';a.rel='noopener';$('#card-feedback').replaceChildren('Copy this link: ',a);}});
function links(c){const q=encodeURIComponent(c.place||c.name+' '+(c.city==='NYC'?'New York':c.city)),pin=c.lat&&c.lng&&!c.nearest,ll=pin?c.lat+','+c.lng:'';return {web:'https://www.google.com/maps/search/?api=1&query='+q,google:isIOS?'comgooglemaps://?q='+q+(pin?'&center='+ll+'&zoom=17':''):'https://www.google.com/maps/search/?api=1&query='+q,apple:isAndroid?(pin?'geo:'+ll+'?q='+q:'geo:0,0?q='+q):'https://maps.apple.com/?q='+q+(pin?'&sll='+ll+'&z=17':'')};}
function openMaps(){const c=card();if(!c||maps.open)return;const l=links(c);$('#maps-name').textContent=c.name;$('#maps-google').href=l.google;$('#maps-apple').href=l.apple;$('#maps-apple').textContent=isAndroid?'Other map apps':'Apple Maps';for(const a of maps.querySelectorAll('a')){a.target=!isIOS&&!isAndroid?'_blank':'_self';a.rel='noopener';}maps.showModal();}
$('#maps-card').addEventListener('click',openMaps);$('#maps-cancel').addEventListener('click',()=>maps.close());maps.addEventListener('click',e=>{if(e.target===maps){const r=maps.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)maps.close();}});
$('#maps-google').addEventListener('click',()=>{if(isIOS&&card()){const fallback=links(card()).web;const timer=setTimeout(()=>{if(!document.hidden)location.href=fallback;},1400);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);},{once:true});}setTimeout(()=>maps.close(),300);});$('#maps-apple').addEventListener('click',()=>setTimeout(()=>maps.close(),300));
let hold=null,start=null,dy=0,dragging=false,holdPointer=null,releaseClickUntil=0;
// Releasing a long press can synthesize a click on the newly opened Maps
// backdrop. Consume that release, not the user's next intentional tap.
document.addEventListener('pointerdown',()=>{releaseClickUntil=0;},true);
document.addEventListener('pointerup',e=>{if(e.pointerId===holdPointer){releaseClickUntil=performance.now()+400;holdPointer=null;}},true);
document.addEventListener('pointercancel',()=>{holdPointer=null;},true);
for(const target of [dialog,maps])target.addEventListener('click',e=>{if(performance.now()<releaseClickUntil){releaseClickUntil=0;e.preventDefault();e.stopImmediatePropagation();}},true);
function cancelHold(){clearTimeout(hold);hold=null;wrap.classList.remove('holding');}
function reset(){cancelHold();holdPointer=null;start=null;dy=0;dragging=false;wrap.style.transform='';wrap.style.opacity='';wrap.classList.remove('dragging','snap');}
wrap.addEventListener('contextmenu',e=>{if(e.target.matches('img'))e.preventDefault();});
wrap.addEventListener('dragstart',e=>{if(e.target.matches('img'))e.preventDefault();});
wrap.addEventListener('pointerdown',e=>{if(dialog.dataset.zoomed==='true'||!e.isPrimary||e.button!==0||!e.target.matches('img'))return;start={x:e.clientX,y:e.clientY,time:performance.now()};dy=0;dragging=false;wrap.setPointerCapture(e.pointerId);wrap.classList.add('holding');hold=setTimeout(()=>{cancelHold();start=null;holdPointer=e.pointerId;openMaps();},650);});
wrap.addEventListener('pointermove',e=>{if(!start)return;dy=e.clientY-start.y;const dx=e.clientX-start.x;if(!dragging&&(Math.abs(dy)>12||Math.abs(dx)>12)){cancelHold();if(Math.abs(dy)>Math.abs(dx))dragging=true;}if(dragging){wrap.classList.add('dragging');wrap.classList.remove('snap');wrap.style.transform=`translateY(${dy}px)`;}});
function release(e){cancelHold();if(e.type==='pointercancel'){reset();return;}if(dragging&&start){const fast=Math.abs(dy)>45&&performance.now()-start.time<280;wrap.classList.add('snap');if(Math.abs(dy)>110||fast){wrap.style.transform=`translateY(${dy<0?'-':' '}120%)`;wrap.style.opacity='0';setTimeout(()=>dialog.close(),200);}else{wrap.style.transform='';wrap.classList.remove('dragging');}}start=null;dragging=false;dy=0;}
wrap.addEventListener('pointerup',release);wrap.addEventListener('pointercancel',release);dialog.addEventListener('close',()=>{reset();if(maps.open)maps.close();$('#card-feedback').textContent='';});
// A zoomed iPhone has a smaller visible viewport than the layout viewport.
// Keep Close / Share / Maps reachable without resetting or disabling its zoom.
function syncVisibleViewport(){
 const v=window.visualViewport,zoomed=!!v&&v.scale>1.05;
 if(dialog.dataset.zoomed!==String(zoomed))reset();
 dialog.dataset.zoomed=String(zoomed);maps.dataset.zoomed=String(zoomed);
 if(!zoomed)return;
 for(const target of [dialog,maps]){
  for(const [name,value] of Object.entries({left:v.offsetLeft,top:v.offsetTop,width:v.width,height:v.height}))target.style.setProperty('--visible-'+name,value+'px');
  target.style.setProperty('--control-scale',String(1/v.scale));
 }
}
window.visualViewport?.addEventListener('resize',syncVisibleViewport);
window.visualViewport?.addEventListener('scroll',syncVisibleViewport);
new MutationObserver(syncVisibleViewport).observe(dialog,{attributes:true,attributeFilter:['open']});
syncVisibleViewport();
})();
