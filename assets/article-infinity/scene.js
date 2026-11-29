/* Shared, deterministic canvas renderer for the article animation and exports. */
(function (scope) {
  const W = 1200, H = 960, DURATION = 10, TAU = Math.PI * 2;
  const palette = { space: '#0a142d', cream: '#f2f0e7', green: '#4ccc76', coral: '#e4645c' };
  function createScene(canvas, paths, createCanvas, Path, {showTitle = false, assets = {}, height = 960, planetY = 480} = {}) {
    const H = height;
    const ctx = canvas.getContext('2d');
    let seed = 837921;
    const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
    const stars = Array.from({ length: 98 }, (_, i) => ({
      x: 40 + random() * 1120, y: 35 + random() * (H - 70),
      r: i % 10 === 0 ? 4 + random() * 4 : .6 + random() * 1.6,
      p: random() * TAU, f: i % 3 + 1, a: .2 + random() * .35, cross: i % 10 === 0
    })).filter(s => !showTitle || !(s.x > 140 && s.x < 1060 && s.y > 60 && s.y < 300));
    const particles = Array.from({ length: 66 }, () => ({
      age: random(), shift: (random() - .5) * 24, size: .8 + random() * 1.6,
      p: random() * TAU
    }));
    const background = createCanvas(W, H), bg = background.getContext('2d');
    const base = bg.createRadialGradient(600, planetY + 50, 0, 600, planetY + 50, Math.max(800, H * .7));
    base.addColorStop(0, '#132444'); base.addColorStop(.55, palette.space); base.addColorStop(1, '#070d1f');
    bg.fillStyle = base; bg.fillRect(0, 0, W, H);
    for (let i = 0; i < 24000; i++) {
      bg.fillStyle = i % 2 ? 'rgba(242,240,231,.025)' : 'rgba(0,0,0,.035)';
      bg.fillRect(random() * W, random() * H, .7 + random(), .7 + random());
    }
    const planet = createCanvas(560, 560), p = planet.getContext('2d');
    p.translate(280, 280);
    const halo = p.createRadialGradient(-15, -5, 214, 0, 0, 258);
    halo.addColorStop(0, 'rgba(198,220,232,.2)'); halo.addColorStop(.4, 'rgba(198,220,232,.07)'); halo.addColorStop(1, 'rgba(198,220,232,0)');
    p.fillStyle = halo; p.beginPath(); p.arc(0, 0, 260, 0, TAU); p.fill();
    p.save(); p.beginPath(); p.arc(0, 0, 225, 0, TAU); p.clip();
    const ocean = p.createRadialGradient(-90, -95, 5, 0, 20, 280);
    ocean.addColorStop(0, '#badbe0'); ocean.addColorStop(.45, '#6dacc0'); ocean.addColorStop(.76, '#3b7f96'); ocean.addColorStop(1, '#254f60');
    p.fillStyle = ocean; p.fillRect(-230, -230, 460, 460);
    const land = p.createLinearGradient(-160, -190, 190, 205);
    land.addColorStop(0, '#c5daa1'); land.addColorStop(.42, '#8bb47c'); land.addColorStop(1, '#4c7955');
    p.save(); p.translate(1.5, 4); p.fillStyle = '#315f54';
    for (const d of paths) p.fill(new Path(d));
    p.restore(); p.fillStyle = land;
    for (const d of paths) p.fill(new Path(d));
    // Fine grain is clipped to the sphere, so the globe keeps a painted surface.
    for (let i = 0; i < 20000; i++) {
      p.fillStyle = i % 2 ? 'rgba(255,249,225,.075)' : 'rgba(19,58,51,.045)';
      p.fillRect(random() * 450 - 225, random() * 450 - 225, .8, .8);
    }
    function cloud(x, y, sx, sy, rotation, alpha) {
      p.save(); p.translate(x, y); p.rotate(rotation); p.scale(sx, sy);
      p.lineCap = 'round'; p.strokeStyle = `rgba(248,247,229,${alpha})`;
      p.lineWidth = 4.3; p.beginPath(); p.moveTo(-40, 1);
      p.bezierCurveTo(-18, -15, -5, 7, 17, -3); p.bezierCurveTo(32, -8, 38, -5, 42, -2); p.stroke();
      p.lineWidth = 2; p.globalAlpha = .6; p.beginPath(); p.moveTo(-25, 7);
      p.bezierCurveTo(-4, 0, 9, 12, 34, 4); p.stroke(); p.restore();
    }
    cloud(-92, -130, 1.25, 1, -.18, .8); cloud(95, -133, .9, 1, .4, .66);
    cloud(-74, 37, 1.05, 1, -.4, .74); cloud(135, 57, .9, 1, .5, .68);
    cloud(-38, 147, 1.2, .8, .16, .65); cloud(-191, -12, .6, 1, -.6, .65);
    const shade = p.createRadialGradient(-100, -110, 45, -15, -40, 300);
    shade.addColorStop(0, 'rgba(255,251,220,.1)'); shade.addColorStop(.58, 'rgba(16,51,42,0)'); shade.addColorStop(1, 'rgba(12,37,33,.55)');
    p.fillStyle = shade; p.fillRect(-230, -230, 460, 460); p.restore();
    p.strokeStyle = 'rgba(215,236,224,.38)'; p.lineWidth = 2;
    p.beginPath(); p.arc(0, 0, 224, -2.8, -.35); p.stroke();

    // Glitch only the globe layer; the stars, orbit and rocket remain continuous.
    const glitchLayer=createCanvas(560,560),gc=glitchLayer.getContext('2d');
    const chromatic=['#ff4f8d','#63e5ff'].map(color=>{
      const c=createCanvas(560,560),cx=c.getContext('2d');
      cx.drawImage(planet,0,0);cx.globalCompositeOperation='source-in';
      cx.fillStyle=color;cx.fillRect(0,0,560,560);return c;
    });
    function glitchedPlanet(amount,frame){
      gc.clearRect(0,0,560,560);gc.save();
      gc.globalAlpha=.5*amount;
      gc.drawImage(chromatic[0],-13*amount,0);gc.drawImage(chromatic[1],13*amount,0);
      gc.globalAlpha=1;
      for(let y=0,i=0;y<560;y+=20,i++){
        const wave=Math.sin(i*17.13+frame*8.71);
        const shift=(Math.abs(wave)>.6?wave*28:wave*3)*amount;
        gc.drawImage(planet,0,y,560,20,shift,y,560,20);
      }
      gc.globalCompositeOperation='source-atop';
      gc.fillStyle=`rgba(195,244,255,${.16*amount})`;
      for(let y=(frame*13)%9;y<560;y+=9)gc.fillRect(0,y,560,1.3);
      gc.restore();return glitchLayer;
    }

    // These are the same glyph crops and ring layout used on the homepage.
    const glyphs = [[29,360,104,191],[151,363,126,204],[293,362,75,213],[389,357,109,212],[512,358,127,219],[664,355,128,222],[825,360,117,214],[961,360,121,209],[1089,359,106,214],[1224,334,151,260],[1374,360,124,216],[1505,357,122,211],[1635,354,114,214]];
    let cursor = 0;
    const ring = [];
    for (let repeat=0;repeat<2;repeat++) {
      glyphs.forEach((source,i)=>{const advance=source[2]/source[3]+.11;ring.push({source,at:cursor+advance/2});cursor+=advance;if(i===5||i===8)cursor+=.5;});
      cursor+=.75;
    }
    ring.forEach(g=>g.angle=g.at/cursor*TAU);
    function logo(x,y,scale,seconds,opacity=1) {
      if(!assets.heart||!assets.letters||opacity<=0)return;
      ctx.save();ctx.globalAlpha=opacity;ctx.translate(x,y);ctx.scale(scale,scale);
      const halo=ctx.createRadialGradient(0,0,20,0,0,300);
      halo.addColorStop(0,'rgba(246,55,108,.16)');halo.addColorStop(1,'rgba(246,55,108,0)');
      ctx.fillStyle=halo;ctx.fillRect(-310,-310,620,620);
      const phase=seconds/20*TAU+.75, tilt=-.18;
      function letters(front) {
        for(const g of ring) {
          const a=g.angle+phase,depth=Math.cos(a);
          if((depth>=0)!==front)continue;
          const x=Math.sin(a)*280,y=depth*88;
          const h=62*(.92+.08*depth),w=h*g.source[2]/g.source[3];
          ctx.save();ctx.translate(x*Math.cos(tilt)-y*Math.sin(tilt),x*Math.sin(tilt)+y*Math.cos(tilt));
          ctx.rotate(tilt);ctx.scale(depth,1);ctx.globalAlpha=opacity*(front?1:.63);
          if(g.source===glyphs[9]&&assets.letterP)ctx.drawImage(assets.letterP,-w/2,-h/2,w,h);
          else ctx.drawImage(assets.letters,...g.source,-w/2,-h/2,w,h);
          ctx.restore();
        }
      }
      letters(false);
      const breath=1+.012*Math.sin(seconds/10*TAU);
      ctx.save();ctx.scale(breath,breath);
      ctx.drawImage(assets.heart,-285,-205,570,570*1041/1511);ctx.restore();
      letters(true);ctx.restore();
    }

    function wordLine(text, baseline, size, arc) {
      ctx.save(); ctx.font = `${size}px 'Fnp Display'`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      const widths = [...text].map(c => ctx.measureText(c).width + 2);
      const width = widths.reduce((a, b) => a + b, 0); let x = (W - width) / 2;
      [...text].forEach((letter, i) => {
        const cx = x + widths[i] / 2, q = (cx - 600) / (width / 2);
        ctx.save(); ctx.translate(cx, baseline + q * q * arc); ctx.rotate(q * .035 + Math.sin(i * 4.8) * .018);
        ctx.lineJoin = 'round'; ctx.miterLimit = 2;
        ctx.strokeStyle = '#8a4644'; ctx.lineWidth = 8; ctx.strokeText(letter, 0, 4);
        ctx.fillStyle = '#a5514c'; ctx.fillText(letter, 0, 4);
        ctx.strokeStyle = palette.coral; ctx.lineWidth = 5.5; ctx.strokeText(letter, 0, 0);
        ctx.fillStyle = palette.green; ctx.fillText(letter, 0, 0);
        ctx.restore(); x += widths[i];
      }); ctx.restore();
    }
    // A spatial figure-eight: one crossing is in front of the globe and the
    // other is behind it. Arc-length sampling keeps the flight speed smooth.
    function figureEight(a) {
      const x = 470 * Math.cos(a), y = 184 * Math.sin(2 * a), tilt = -.11;
      return { x: x * Math.cos(tilt) - y * Math.sin(tilt),
        y: x * Math.sin(tilt) + y * Math.cos(tilt), z: Math.sin(a) };
    }
    const samples = 4096, distances = [0];
    let previous = figureEight(0);
    for (let i = 1; i <= samples; i++) {
      const point = figureEight(i / samples * TAU);
      distances.push(distances[i - 1] + Math.hypot(point.x - previous.x, point.y - previous.y));
      previous = point;
    }
    const routeLength = distances[samples];
    function orbit(progress, cy) {
      const target = ((progress / TAU % 1) + 1) % 1 * routeLength;
      let low = 0, high = samples;
      while (high - low > 1) {
        const mid = (low + high) >> 1;
        if (distances[mid] < target) low = mid; else high = mid;
      }
      const fraction = (target - distances[low]) / (distances[high] - distances[low]);
      const point = figureEight((low + fraction) / samples * TAU);
      return { x: 600 + point.x, y: cy + point.y, z: point.z };
    }
    function sparkle(x, y, r, alpha) {
      ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = '#f8e7b3';
      ctx.beginPath(); ctx.moveTo(x, y-r); ctx.quadraticCurveTo(x+r*.14, y-r*.14, x+r*.7, y);
      ctx.quadraticCurveTo(x+r*.14,y+r*.14,x,y+r); ctx.quadraticCurveTo(x-r*.14,y+r*.14,x-r*.7,y);
      ctx.quadraticCurveTo(x-r*.14,y-r*.14,x,y-r); ctx.fill(); ctx.restore();
    }
    function trail(theta, cy, front) {
      ctx.save(); ctx.lineCap = 'butt';
      const segments = 220, length = TAU;
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < segments; i++) {
          const u = i / segments, a = theta - length * (1-u);
          const v = orbit(a, cy), end = orbit(a + length / segments + .001, cy);
          if ((v.z >= 0) !== front) continue;
          const power = .16 + .84 * Math.pow(u, 1.65), depth = .85 + .15 * v.z;
          ctx.globalAlpha = power * [ .035, .13, .9, .85 ][pass];
          ctx.strokeStyle = ['#ffc56b', '#ffd590', '#ffdc92', '#fff7de'][pass];
          ctx.lineWidth = ([44, 18, 6, 1.5][pass] * (.55 + .45*u)) * depth;
          ctx.beginPath(); ctx.moveTo(v.x,v.y); ctx.lineTo(end.x,end.y); ctx.stroke();
        }
      }
      for (const part of particles) {
        const a = theta - .18 - part.age * 6, v = orbit(a,cy);
        if ((v.z >= 0) !== front) continue;
        const fade = (1-part.age) * .65;
        const wobble = Math.sin(a * 4 + part.p) * 3;
        ctx.globalAlpha = fade; ctx.fillStyle = '#ffe2a2'; ctx.beginPath();
        ctx.arc(v.x + part.shift*.25, v.y + part.shift + wobble, part.size*(1-part.age*.4), 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    function rocket(theta, cy, phase) {
      const v = orbit(theta,cy), next = orbit(theta+.001,cy);
      ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(Math.atan2(next.y-v.y,next.x-v.x)+Math.sin(theta*2)*.055);
      const scale = 1.14 + v.z * .18; ctx.scale(scale,scale);
      const flare = 1 + .1 * Math.sin(phase*TAU*16);
      ctx.fillStyle = 'rgba(255,200,112,.24)'; ctx.beginPath(); ctx.ellipse(-34,0,32*flare,11,0,0,TAU); ctx.fill();
      ctx.fillStyle = '#ffcc78'; ctx.beginPath(); ctx.moveTo(-21,-6); ctx.quadraticCurveTo(-45,-9,-62*flare,0); ctx.quadraticCurveTo(-44,9,-21,6);ctx.fill();
      ctx.fillStyle = '#fff4cf'; ctx.beginPath(); ctx.moveTo(-21,-3);ctx.quadraticCurveTo(-39,-5,-49*flare,0);ctx.quadraticCurveTo(-38,5,-21,3);ctx.fill();
      const cherry=ctx.createLinearGradient(0,-24,0,24);cherry.addColorStop(0,'#ff749a');cherry.addColorStop(.42,'#ed315c');cherry.addColorStop(1,'#991335');
      ctx.fillStyle = cherry;ctx.strokeStyle='#75152d';ctx.lineWidth=1.3;
      ctx.beginPath();ctx.moveTo(-4,-10);ctx.quadraticCurveTo(-21,-26,-31,-21);ctx.lineTo(-24,-6);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-4,10);ctx.quadraticCurveTo(-21,26,-31,21);ctx.lineTo(-24,6);ctx.closePath();ctx.fill();ctx.stroke();
      const body = ctx.createLinearGradient(0,-16,0,16); body.addColorStop(0,'#fffef3');body.addColorStop(.4,'#f2ecda');body.addColorStop(1,'#a2acb3');
      ctx.fillStyle=body;ctx.strokeStyle='#52634f';ctx.lineWidth=1.2;
      ctx.beginPath();ctx.moveTo(33,0);ctx.bezierCurveTo(14,-21,-10,-20,-25,-10);ctx.lineTo(-25,10);ctx.bezierCurveTo(-10,20,14,21,33,0);ctx.fill();ctx.stroke();
      ctx.fillStyle=cherry;ctx.beginPath();ctx.moveTo(33,0);ctx.quadraticCurveTo(23,-11,12,-14);ctx.quadraticCurveTo(19,0,12,14);ctx.quadraticCurveTo(23,11,33,0);ctx.fill();
      ctx.strokeStyle='rgba(255,244,244,.78)';ctx.lineWidth=1.8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(19,-8);ctx.quadraticCurveTo(24,-5,27,-2);ctx.stroke();
      ctx.save();ctx.translate(-1,0);ctx.rotate(Math.PI/2);
      const glass=ctx.createLinearGradient(-6,-7,6,7);glass.addColorStop(0,'#b9eef9');glass.addColorStop(.45,'#76b1cd');glass.addColorStop(1,'#28577c');
      ctx.fillStyle=glass;ctx.strokeStyle='#ca254e';ctx.lineWidth=2.6;
      ctx.beginPath();ctx.moveTo(0,7);ctx.bezierCurveTo(-14,-1,-7,-11,0,-5);ctx.bezierCurveTo(7,-11,14,-1,0,7);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-5,-3);ctx.quadraticCurveTo(-6,-1,-4,1);ctx.stroke();ctx.restore();
      ctx.fillStyle='#c8234b';ctx.fillRect(-26,-8,4,16);ctx.restore();
    }
    function render(seconds, {worldMix = 0, distantPlanet = true, glitch = 0, glitchFrame = 0} = {}) {
      const phase = ((seconds % DURATION) + DURATION) % DURATION / DURATION;
      const theta = phase * TAU - .45, cy = (showTitle ? 600 : planetY) + Math.sin(phase*TAU) * 6;
      ctx.save();ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      ctx.drawImage(background,0,0);
      for (const s of stars) {
        const wave=.5+.5*Math.sin(seconds*TAU/(5.8+s.f*.9)+s.p);
        const twinkle=s.a*(.74+.26*wave);
        if(s.cross) {
          const alpha=.12+s.a*(.4+.92*wave*wave);
          ctx.save();ctx.globalAlpha=alpha*.16;
          const glow=ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r*2.2);
          glow.addColorStop(0,'#c6dce8');glow.addColorStop(1,'rgba(198,220,232,0)');
          ctx.fillStyle=glow;ctx.fillRect(s.x-s.r*2.2,s.y-s.r*2.2,s.r*4.4,s.r*4.4);ctx.restore();
          sparkle(s.x,s.y,s.r*(.93+.1*wave),alpha);
        }
        else {ctx.globalAlpha=twinkle;ctx.fillStyle='#d8e5fa';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill();}
      }
      ctx.globalAlpha=1;
      const mix=Math.max(0,Math.min(1,worldMix));
      // Both planets are always present; the distant one is deliberately quiet.
      const distant={x:1010,y:165,scale:.13,opacity:.38};
      if(distantPlanet&&mix<1)logo(distant.x,distant.y,distant.scale,seconds,distant.opacity*(1-mix));
      if(distantPlanet&&mix>0){
        ctx.save();ctx.globalAlpha=distant.opacity*mix;
        ctx.translate(distant.x,distant.y);ctx.scale(distant.scale,distant.scale);ctx.drawImage(planet,-280,-280);ctx.restore();
      }
      if (showTitle) {
        wordLine('FROM A FRIEND',148,100,-7);
        wordLine('TO INFINITY',274,126,7);
      }
      // Far orbit and rocket are drawn before the planet for natural occlusion.
      trail(theta,cy,false);
      const v=orbit(theta,cy);
      if(v.z<0) rocket(theta,cy,phase);
      if(mix<1){
        ctx.save();ctx.globalAlpha=1-mix;ctx.translate(600,cy);ctx.scale(1-.08*mix,1-.08*mix);ctx.drawImage(glitch>0?glitchedPlanet(glitch,glitchFrame):planet,-280,-280);
        // A restrained warm reflection follows the rocket on the near pass.
        if(v.z>0){
          ctx.beginPath();ctx.arc(0,0,225,0,TAU);ctx.clip();
          const light=ctx.createRadialGradient(v.x-600,v.y-cy,0,v.x-600,v.y-cy,340);
          light.addColorStop(0,'rgba(255,212,141,.1)');light.addColorStop(1,'rgba(255,212,141,0)');
          ctx.fillStyle=light;ctx.fillRect(-225,-225,450,450);
        }ctx.restore();
      }
      if(mix>0)logo(600,cy,.88+.12*mix,seconds,mix);
      trail(theta,cy,true);
      if(v.z>=0) rocket(theta,cy,phase);
      ctx.restore();
      return {phase,rocket:{x:v.x,y:v.y,depth:v.z},planet:{x:600,y:cy,radius:225},worldMix:mix,distant};
    }
    return {render,duration:DURATION,width:W,height:H,orbit,routeLength};
  }
  scope.FnpInfinity = {createScene, width:W, height:H, duration:DURATION};
})(typeof module !== 'undefined' ? module.exports : globalThis);
