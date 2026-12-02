/* Shared texture and approved printed-serif footer for canvas exports. */
(() => {
  'use strict';
  const base=document.currentScript.src,cache=new Map();
  function load(file){
    if(!cache.has(file))cache.set(file,new Promise(resolve=>{
      const image=new Image();image.onload=()=>resolve(image);
      image.onerror=()=>{cache.delete(file);resolve(null);};
      image.src=new URL(file,base).href;
    }));
    return cache.get(file);
  }
  window.FnpCardFinish={async paint(ctx,color){
    const valid=['blue','green','gold'].includes(color);
    const [surface,footer]=await Promise.all([
      load('front-surface.svg?v=20261201-aligned'),
      valid?load('footer-'+color+'.svg?v=20261201-serif'):Promise.resolve(null)
    ]);
    if(!surface||(valid&&!footer))return false;
    ctx.save();
    // The SVG supplies the exact notched panel and photo/icon exclusions.
    ctx.globalCompositeOperation='multiply';
    ctx.drawImage(surface,0,0,ctx.canvas.width,ctx.canvas.height);
    ctx.restore();
    if(footer){ctx.save();ctx.globalCompositeOperation='source-over';ctx.drawImage(footer,0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();}
    return true;
  }};
})();
