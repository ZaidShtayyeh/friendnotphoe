(async function(){
 'use strict';
 const root=document.getElementById('fnp-planet-swap');
 const canvas=root.querySelector('canvas'),pause=root.querySelector('.fnp-pause'),swap=root.querySelector('.fnp-swap'),status=root.querySelector('.fnp-status');
 const load=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src;});
 try{
 const [paths,heart,letters,letterP]=await Promise.all([fetch('land-paths.json').then(r=>{if(!r.ok)throw Error('Map unavailable');return r.json();}),load('heart.webp'),load('letters.webp'),load('../home-heart-v2/letter-p-clean.webp')]);
 const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const scene=FnpInfinity.createScene(canvas,paths,makeCanvas,Path2D,{assets:{heart,letters,letterP}});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const model={time:2.3,playing:!reduced.matches,mix:0,target:0,startMix:0,start:null,visible:true};
 function labels(){
  pause.textContent=model.playing?'Pause':'Play';pause.setAttribute('aria-label',`${model.playing?'Pause':'Play'} animation`);
  swap.setAttribute('aria-pressed',String(model.target===1));
  status.textContent=model.target?'Friend Not Phoe in front. Earth in the distance.':'Earth in front. Friend Not Phoe in the distance.';
  canvas.setAttribute('aria-label',model.target?'A rocket follows a glowing infinity around the Friend Not Phoe heart and orbiting green letters. A small Earth floats in the distance.':'A rocket follows a glowing infinity around Earth, oriented toward Palestine. A small Friend Not Phoe logo floats in the distance.');
 }
 const draw=()=>scene.render(model.time,{worldMix:model.mix});
 let frame=0,previous=null;
 function tick(now){
  frame=0;
  const dt=previous===null?0:Math.min((now-previous)/1000,.08);previous=now;
  if(model.visible&&!document.hidden){
   if(model.playing)model.time+=dt;
   if(model.start!==null){const t=Math.min(1,(now-model.start)/700),ease=t*t*(3-2*t);model.mix=model.startMix+(model.target-model.startMix)*ease;if(t===1)model.start=null;}
   draw();
   if(model.playing||model.start!==null)frame=requestAnimationFrame(tick);
  }
 }
 function wake(){if(!frame&&model.visible&&!document.hidden){previous=null;frame=requestAnimationFrame(tick);}}
 pause.addEventListener('click',()=>{model.playing=!model.playing;labels();wake();});
 let spin;
 swap.addEventListener('click',()=>{
  model.startMix=model.mix;model.target=model.target?0:1;model.start=reduced.matches?null:performance.now();
  if(reduced.matches)model.mix=model.target;
  else{spin?.cancel();spin=swap.querySelector('.swap-orbit').animate([{transform:'rotate(-9deg)'},{transform:'rotate(351deg)'}],{duration:700,easing:'cubic-bezier(.25,.75,.3,1)'});}
  labels();draw();wake();
 });
 reduced.addEventListener('change',e=>{model.playing=!e.matches;model.mix=model.target;model.start=null;labels();draw();wake();});
 document.addEventListener('visibilitychange',wake);
 addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='fnp-art-visibility')return;model.visible=Boolean(e.data.active);if(model.visible)wake();});
 root.readState=()=>({...model});labels();draw();root.dataset.ready='true';wake();
 }catch(error){status.textContent='The animation could not load. Please refresh to try again.';pause.disabled=true;swap.disabled=true;console.error(error);}
})();
