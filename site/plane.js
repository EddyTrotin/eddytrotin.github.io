(() => {
  'use strict';
  const canvas = document.getElementById('plane');
  const footer = document.getElementById('contact');
  const landscape = footer.querySelector('.dusk img');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !footer) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, min, max } = Math;
  const clamp = x => Math.max(-1, Math.min(1, x));
  const mix = (a, b, f) => [a[0] + f*(b[0]-a[0]), a[1] + f*(b[1]-a[1])];
  // Nose, left and right wingtips, roots of the two folds, and the keel.
  const folds = [
    [.72,0,0], [-.36,-.508,-.095], [-.36,.508,-.095],
    [-.328,-.051,0], [-.328,.051,0], [-.394,0,.31]
  ];
  let visible = false, frame = 0, last = 0, clock = 0, side;
  let tx = 0, ty = 0, x = 0, y = 0, distance = 0;
  function measure() {
    const bounds=footer.getBoundingClientRect();
    distance=max(0,min(1,1-(innerHeight-bounds.top)/bounds.height));
  }
  function pan() {
    if(reduced.matches) {
      landscape.style.transform='';
      return;
    }
    const zoom=1.065+distance*.22;
    landscape.style.transform='translate3d('+(-x*1.6)+'%,'+(-y*1.9-distance*7)+'%,0) scale('+zoom+')';
  }

  // A single tile of fine fibres follows the sheet rather than the viewport.
  const paper = document.createElement('canvas');
  paper.width = paper.height = 192;
  const source = paper.getContext('2d');
  const pixels = source.createImageData(192,192);
  for (let i=0; i<pixels.data.length; i+=4) {
    const level = Math.random() > .5 ? 255 : 0;
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=level;
    pixels.data[i+3] = Math.random() * 12;
  }
  source.putImageData(pixels,0,0);
  const grain = ctx.createPattern(paper, 'repeat');

  const path = (...points) => {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(p => ctx.lineTo(...p));
  };
  function gradient(from,to,stops) {
    const g=ctx.createLinearGradient(...from,...to);
    stops.forEach(([at,color])=>g.addColorStop(at,color));
    return g;
  }
  function face(tip,a,b,colors,shade=0) {
    const midpoint=mix(a,b,.5);
    ctx.save();
    path(tip,a,b);
    ctx.closePath();
    // Measure the light falloff across the fold, perpendicular to its edge.
    const dx=tip[0]-a[0], dy=tip[1]-a[1];
    const lengthSq=dx*dx+dy*dy;
    const distance=((b[1]-a[1])*dx-(b[0]-a[0])*dy)/lengthSq;
    const edge=[a[0]-dy*distance,a[1]+dx*distance];
    ctx.fillStyle=gradient(a,edge,colors);
    ctx.fill();
    ctx.strokeStyle='rgba(69,49,35,.23)';
    ctx.lineWidth=.85;
    ctx.stroke();
    ctx.clip();
    ctx.fillStyle=gradient(midpoint,tip,[[0,'#1c112109'],[.47,'#ffffff00'],[1,'#fffae710']]);
    ctx.fillRect(-600,-600,2300,2300);
    if (shade>0) {
      ctx.fillStyle=gradient(tip,b,[[0,'rgba(49,43,39,'+shade+')'],[1,'#312b2700']]);
      ctx.fillRect(-600,-600,2300,2300);
    }
    const scale=1.65;
    ctx.translate(...tip);
    ctx.rotate(Math.atan2(midpoint[1]-tip[1],midpoint[0]-tip[0]));
    ctx.scale(scale,scale);
    ctx.fillStyle=grain;
    ctx.fillRect(-850,-850,1700,1700);
    ctx.restore();
  }
  function seam(a,b,c,width=1) {
    path(a,b);
    ctx.strokeStyle=c;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  function render() {
    const t = reduced.matches ? 0 : clock;
    const travel = reduced.matches ? 0 : max(0,1-t/1.6);
    const glide = travel**3;
    const yaw = .69 - .25*y - .10*x + .064*sin(t*1.35) + glide*.35;
    const tilt = .63 + .215*x + .07*sin(t*1.1) - .22*glide;
    const roll = .41 + .255*x - .17*y + .10*sin(t*1.7) - glide*.62;
    // View the folded sheet from the tail. Banking rotates around the nose axis.
    const vertices = folds.map(([u,v,w])=>{
      const span=v*cos(roll)+w*sin(roll);
      const depth=w*cos(roll)-v*sin(roll);
      const dx=u*cos(tilt)-depth*sin(tilt);
      const z= -u*sin(tilt)-depth*cos(tilt);
      const lens=3.8/(3.8-z);
      return [(dx*cos(yaw)+span*sin(yaw))*lens,(span*cos(yaw)-dx*sin(yaw))*lens];
    });
    const horizontal=vertices.map(p=>p[0]), vertical=vertices.map(p=>p[1]);
    const left=min(...horizontal), right=max(...horizontal), top=min(...vertical), bottom=max(...vertical);
    const k=min(885,882/max(right-left,bottom-top))*(1-.80*glide);
    const cx=500 + 28*x + 13*sin(t*.9) - 340*glide;
    const cy=500 + 19*y + 29*sin(t*1.78) + 350*glide;
    const [tip,port,starboard,a,b,keel]=vertices.map(([i,j])=>[
      cx+(i-(right+left)*.5)*k, cy+(j-(top+bottom)*.5)*k
    ]);
    ctx.setTransform(side/1000,0,0,side/1000,0,0);
    ctx.clearRect(0,0,1000,1000);
    face(tip,a,keel,[[0,'#2f2927'],[.45,'#655751'],[1,'#b79b87']]);
    face(tip,keel,b,[[0,'#453a37'],[.77,'#8e7c72'],[1,'#ab998f']]);
    seam(tip,keel,'#18141088',1.8);
    face(tip,a,port,[[0,'#a8a39c'],[.06,'#cfcbc5'],[.57,'#e3e1d8'],[1,'#f7f5ec']],max(0,roll*.3));
    face(tip,b,starboard,[[0,'#e1ded6'],[.09,'#f6f4ee'],[.55,'#fffef9'],[1,'#f5f2e9']],max(0,.15-roll*.16));
    seam(tip,port,'#fffdf9',1.6);
    seam(tip,a,'#fffdf8aa',1.4);
    seam(tip,b,'#fffcf3',2.4);
    seam(tip,starboard,'#fffaf5',1.2);
    seam(starboard,b,'#f9ede2',1.8);
  }

  function tick(now) {
    frame=0;
    if (!visible || document.hidden || !side) return;
    const dt=last ? min(.065,(now-last)/1000) : 0;
    if (reduced.matches) {
      x=y=0;
      pan();
      render();
      return;
    }
    if (!last || dt>=(clock<1.6 || Math.abs(tx-x)+Math.abs(ty-y)>.01 ? .012 : .031)) {
      last=now;
      clock+=dt;
      const follow=1-Math.exp(-dt*6.8);
      x+=(tx-x)*follow;
      y+=(ty-y)*follow;
      pan();
      render();
    }
    schedule();
  }
  function schedule() {
    if (!frame && visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(()=>{
    side=Math.round(canvas.clientWidth*min(devicePixelRatio,2));
    if (side && (side!==canvas.width || side!==canvas.height)) canvas.width=canvas.height=side;
    schedule();
  }).observe(canvas);
  window.addEventListener('scroll',()=>{if(visible)measure();},{passive:true});
  window.addEventListener('resize',measure);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    last=0;
    if (visible) measure();
    if (!visible) clock=tx=ty=x=y=0;
    schedule();
  }).observe(footer);
  footer.addEventListener('pointermove',e=>{
    if (!visible || reduced.matches || e.pointerType==='touch') return;
    const bounds=footer.getBoundingClientRect();
    tx=clamp(2*(e.clientX-bounds.left)/bounds.width-1);
    ty=clamp(2*(e.clientY-bounds.top)/bounds.height-1);
  });
  footer.addEventListener('pointerleave',()=>{tx=ty=0;});
  document.addEventListener('visibilitychange',()=>{last=0;schedule();});
  reduced.addEventListener('change',()=>{tx=ty=last=0;clock=1.6;schedule();});
})();
