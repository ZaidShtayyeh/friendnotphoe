/* Same paper layer for shared image files as for cards on screen. */
(() => {
  'use strict';
  const src=new URL('front-surface.svg?v=20261201-aligned',document.currentScript.src).href;
  let surface;
  function load(){
    if(!surface)surface=new Promise(resolve=>{
      const image=new Image();
      image.onload=()=>resolve(image);
      image.onerror=()=>{surface=null;resolve(null);};
      image.src=src;
    });
    return surface;
  }
  window.FnpCardFinish={async paint(ctx){
    const image=await load();
    if(!image)return false;
    ctx.save();
    // Safety clip stays inside the opaque card. The SVG supplies the exact
    // notched panel and centered photo/icon exclusions for every render path.
    ctx.beginPath();
    ctx.rect(ctx.canvas.width*98/1500,ctx.canvas.height*98/2100,ctx.canvas.width*1304/1500,ctx.canvas.height*1898/2100);
    ctx.clip();
    ctx.globalCompositeOperation='multiply';
    ctx.drawImage(image,0,0,ctx.canvas.width,ctx.canvas.height);
    ctx.restore();
    return true;
  }};
})();
