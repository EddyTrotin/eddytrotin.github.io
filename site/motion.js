(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const clamp = n => Math.min(1,Math.max(0,n));
  const curve = (x,from,to) => {const t=clamp((x-from)/(to-from)); return t*t*(3-2*t)};
  const ease='cubic-bezier(.16,.88,.25,1)';
  const shift = (x,y,z=1) => 'translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) scale('+z.toFixed(4)+')';
  const hero = $('.hero'), stage = $('.stage'), range = $('.range'), summit = $('.outcrop');
  const skyline = $('.skyline'), night = $('.night'), shade = $('.shade'), veil = $('.veil');
  const offset = root.dataset.scene==='arete', midnight = root.dataset.scene==='nuit';
  const name = $('h1'), role = $('.role'), canvas = $('#flight'), ctx = canvas.getContext('2d');
  const trace = $('.trace'), portrait = $('.trace img');
  const nav = $('#header'), links = $$('nav a'), panels = [...links.map(a=>$(a.hash)), $('#contact')];
  const bar=$('.progress');
  let width, height, distance, current=-1, frame, artFrame, lastDraw=0;
  let aimX=0,aimY=0,x=0,y=0,progress=0,inFrame=false,opening=0,lastText=-1;

  // Separate letters travel through the shot in a wave towards the horizon.
  for(const word of $$('.reel>span')){
    word.innerHTML=Array.from(word.textContent,c=>'<span class="letter">'+c+'</span>').join('');
  }
  const glyphs=$$('.letter');
  root.classList.add('live');
  const enter = new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.add('shown');
        enter.unobserve(entry.target);
      }
    }
  },{rootMargin:'0px 0px -3% 0px'});
  $$('.reveal, .invitation').forEach(el=>enter.observe(el));
  function start(){
    if(reduced.matches || scrollY>20 || location.hash.length>1) return;
    opening=performance.now();
    glyphs.forEach((g,i)=>g.animate([
      {transform:'translateY(68%) rotate(9deg)',opacity:0,clipPath:'inset(0 0 100% 0)'},
      {transform:'translateY(0) rotate(0)',opacity:1,clipPath:'inset(0 0 0% 0)'}
    ],{duration:900,delay:36*i,easing:ease,fill:'backwards'}));
    for (const [el,dy,delay] of [[range,9,0],[summit,26,70]]) {
      el.animate([{translate:'-50% '+dy+'%'},{translate:'-50% 0%'}],
        {duration:1250,delay,easing:ease,fill:'backwards'});
    }
  }

  function paintScene(){
    const t=progress;
    const flight=curve(t,0,1);
    const small=width<=650;
    const depth=small?.52:1;
    const farShift=Math.min(32,width*.02);
    const nearShift=Math.min(82,width*.047);
    // Keep the summit in frame while the lens moves past the outer ridges.
    const pan=offset ? width*(small?.175:.228)*flight : 0;
    range.style.transform=shift(-x*farShift-pan*.35,-y*height*.019-flight*height*.15,1.078+flight*.34);
    summit.style.transform=shift(-x*nearShift-pan,-y*height*.038-flight*height*(offset?.022:.1),1.015+flight*(offset?.68:small?.86:.98));
    veil.style.transform=shift(-x*nearShift*.75,-flight*height*.15,1+flight);
    skyline.style.transform=shift(x*width*.016,-height*(.125*flight-y*.01),1+flight*.24);
    const dusk=midnight ? 1-curve(t,.3,.92) : curve(t,.29,.88);
    night.style.opacity=dusk;
    night.style.transform=shift(x*width*.009,-height*(.135*flight-y*.005));
    shade.style.opacity=midnight ? dusk*.68 : curve(t,.24,.99)*.91;
    veil.style.opacity=midnight ? 1-.7*dusk : 1-curve(t,.27,.68);
    // Text is fixed while looking around. Only scrolling moves it.
    if(t===lastText)return;
    lastText=t;
    role.style.transform=shift(0,-height*t*.4);
    role.style.opacity=1-curve(t,.04,.32);
    name.style.transform=shift(0,height*t*.13,1+t*(offset?.24:.48));
    glyphs.forEach((glyph,i)=>{
      const side=i/(glyphs.length-1)-.5;
      const weight=1-Math.abs(side*2);
      const phase=curve(t,.015+weight*.115,.54+weight*.15);
      const dx=width*side*phase*.38*depth;
      const dy=height*(phase*.57-Math.sin(phase*Math.PI)*.035);
      glyph.style.transform=shift(dx,dy)+' rotate('+(phase*side*35)+'deg)';
      glyph.style.opacity=1-curve(phase,.56,.92);
    });
  }

  // The flock glides at three distances, with asynchronous wing beats.
  const birds=[
    [0,0,13,.4],[.038,.016,16,.68],[.068,-.024,11,1.8],[.086,.034,8,2.4],
    [.122,.006,10,3.8],[.157,.041,6,5.3],[-.046,.026,7,5.9]
  ];
  function drawFlight(seconds){
    if(!ctx)return;
    const scale=width<650?.72:Math.min(1.6,width/1190);
    const track= (offset&&width>650?.91:.765) - (seconds*.029)%1.56;
    const center=track<-.28 ? track+1.56 : track;
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle='#191917';
    ctx.globalAlpha=midnight ? curve(progress,.66,.97) : 1-curve(progress,.22,.52);
    const birdLine=offset ? (width<=650?.566:.373) : (width<=650?.516:.565);
    for(const [dx,dy,size,seed] of birds){
      const vx=width*(center+dx)+x*width*.028;
      const vy=height*(birdLine+dy+Math.sin(seconds*1.15+seed)*.011+Math.sin(seconds*.51)*.022-progress*.15)+y*12;
      if(offset && width>650) ctx.globalAlpha=(1-curve(progress,.22,.52))*curve(vx/width,.57,.65);
      const flap=Math.sin(seconds*5.2+seed*3)*(.32+.27*Math.cos(seconds*2+seed))-.24;
      const span=size*scale*(.86+.14*Math.cos(seed+seconds));
      ctx.save();
      ctx.translate(vx,vy);
      ctx.rotate(-.27+Math.sin(seed+seconds*.85)*.35);
      ctx.scale(span,span);
      ctx.beginPath();
      ctx.moveTo(-1,flap);
      ctx.quadraticCurveTo(-.44,flap*.7-.29,-.06,-.09);
      ctx.quadraticCurveTo(.47,flap*.64-.44,1,flap*.87);
      ctx.quadraticCurveTo(.43,flap*.62-.19,.06,.12);
      ctx.lineTo(-.05,.14);
      ctx.quadraticCurveTo(-.59,flap*.63-.12,-1,flap);
      ctx.fill();
      ctx.restore();
    }
    const starlight = midnight ? 1-curve(progress,.25,.72) : curve(progress,.53,.9);
    ctx.globalAlpha=starlight;
    ctx.fillStyle='#fffbec';
    if(ctx.globalAlpha>.005) {
      for(let i=1;i<Math.max(48,width*.11);i++){
        const xx=(Math.sin(i*48.23)*1245.31%1+.99999)*.5*width;
        const yy=(Math.cos(i*13.53)*687.82%1+1)*.323*height;
        const z=1+(i%7)*.28;
        ctx.globalAlpha=starlight*(.62+Math.sin(i+seconds*.92)*.26)*curve(yy,54,Math.max(112,height*.18));
        ctx.beginPath();ctx.arc(xx+x*width*.009,yy+y*height*.005-progress*height*.135,z*.35,0,Math.PI*2);ctx.fill();
      }
      const stroke=(seconds+.01)%6.4;
      if(stroke>0&&stroke<1.38&&!reduced.matches){
        const u=stroke/1.38, sx=width*(.97-.46*u), sy=height*(.22+.43*u);
        ctx.globalAlpha=starlight*Math.sin(u*Math.PI)**2;
        const tail=ctx.createLinearGradient(sx,sy,sx+width*.22,sy-height*.206);
        tail.addColorStop(0,'#fff');tail.addColorStop(.24,'#ffb585ae');tail.addColorStop(1,'#ffae7a00');
        ctx.strokeStyle=tail;ctx.lineWidth=1.6;
        ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+width*.22,sy-height*.206);ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
  }
  function animate(now){
    artFrame=0;
    if(document.hidden||reduced.matches||!inFrame||$('#project').open)return;
    const dt=Math.min(70,now-(animate.time||now-16));animate.time=now;
    const s=(now-opening)/1000;
    const damping=1-Math.exp(-dt/145);
    const sway=Math.sin(s*.64)*.135;
    x += (aimX+sway-x)*damping;
    y += (aimY+Math.sin(s*.88)*.17-y)*damping;
    paintScene();
    if(now-lastDraw>=30){drawFlight(s);lastDraw=now}
    artFrame=requestAnimationFrame(animate);
  }
  function wake(){
    if(!artFrame && !document.hidden && !reduced.matches && inFrame) artFrame=requestAnimationFrame(animate);
  }
  $('#project').addEventListener('close',wake);
  document.addEventListener('visibilitychange',wake);
  stage.addEventListener('pointermove',e=>{
    if(!fine.matches||reduced.matches)return;
    aimX=Math.max(-1,Math.min(1,2*e.clientX/width-1));
    aimY=Math.max(-1,Math.min(1,2*e.clientY/height-1));
  });
  stage.addEventListener('pointerleave',()=>{aimX=aimY=0});

  function update(){
    frame=0;
    const scroll=Math.max(0,scrollY);
    const view=innerHeight;
    const total=Math.max(1,root.scrollHeight-view);
    const previous=inFrame;
    inFrame=scroll<height+distance;
    progress=reduced.matches?0:clamp(scroll/Math.max(1,distance));
    canvas.style.zIndex=(midnight?progress<.67:progress>.52)?'0':'2';
    let at=0;
    panels.forEach((p,i)=>{if(p.getBoundingClientRect().top<view*.37)at=i});
    if(scroll>=total-4)at=panels.length-1;
    const rect=trace.parentElement.getBoundingClientRect();
    nav.classList.toggle('scrolled',scroll>height*.103);
    if(at!==current){
      current=at;
      links.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    }
    bar.style.transform='scaleX('+clamp(scroll/total)+')';
    if(!previous&&inFrame)wake();
    if(reduced.matches)return;
    if(rect.top<view+100 && rect.bottom>0){
      const a=curve((view-rect.top)/view,.05,.79);
      const fraction=clamp((view-rect.top)/(view+rect.height));
      const extra=width>800?1-a:0;
      const zoom=1+extra*1.44;
      const crop=(1-1/zoom)*50;
      trace.style.transformOrigin='left center';
      trace.style.transform='scale('+zoom+')';
      trace.style.clipPath='inset('+crop+'% 0 round 5px)';
      portrait.style.transform='translateY('+((fraction-.5)*14)+'%) scale(1.055)';
      $('.bio').style.opacity=width>800?curve(a,.48,1):1;
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  function reset(){
    width=stage.clientWidth;height=stage.clientHeight;distance=hero.clientHeight-height;
    const dpr=Math.min(devicePixelRatio,1.5);
    const pixelWidth=Math.round(width*dpr), pixelHeight=Math.round(height*dpr);
    if(canvas.width!==pixelWidth) canvas.width=pixelWidth;
    if(canvas.height!==pixelHeight) canvas.height=pixelHeight;
    ctx?.setTransform(dpr,0,0,dpr,0,0);
    lastText=-1;
    if(reduced.matches){
      document.getAnimations().forEach(animation=>animation.cancel());
      x=0;y=0;progress=0;
      paintScene();drawFlight(0);
      [trace,portrait,$('.bio')].forEach(el=>el.removeAttribute('style'));
    }
    update();wake();
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',reset);
  // The pinned scene also changes height when the motion setting changes.
  new ResizeObserver(()=>{
    if(hero.clientHeight!==height+distance || stage.clientHeight!==height || stage.clientWidth!==width) reset();
  }).observe(hero);
  reduced.addEventListener('change',reset);
  reset();start();
})();
