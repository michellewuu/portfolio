// The contour echoes the raised hands in Posture of Stillness.
// Sample it once, then displace each grain, never the HTML or the page scroll.
(() => {
  const panel = document.querySelector('.opening');
  const canvas = panel.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.Path2D) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  const outline = new Path2D(panel.querySelector('#body-path').getAttribute('d'));
  const tau = Math.PI * 2;
  const {sin, cos, sqrt, log} = Math;
  let seed = 42309;
  function rand() {
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  const normal = () => sqrt(-2 * log(1-rand())) * cos(tau * rand());
  const shades = ['#191821','#463e59','#6f6993','#a39acd','#956724','#cea44e','#23212b'];
  const layers = shades.map(() => []);
  function grain(layer,x,y,size,alpha) {
    const angle = rand()*tau;
    const length = 25+rand()*160;
    layers[layer].push({x, y, size, alpha, dx:cos(angle)*length, dy:sin(angle)*length*.52, delay:rand()*.32});
  }
  // Human figure, including the empty spaces between arms, hands and head.
  for (let i=0;i<34000;i++) {
    let x=rand()*106-53, y=rand()*314-157;
    if (!ctx.isPointInPath(outline,x,y,'evenodd')) continue;
    let n = rand();
    const scatter = n < .87 ? .55 : n < .96 ? 2.4 : 11;
    grain(n<.68 ? 0 : n<.86 ? 1 : n<.94 ? 2 : 4,
      x+normal()*scatter,y+normal()*scatter, .62+rand()*1.42, .46+rand()*.54);
  }
  // Two airy banks of particles following folded curves like projected light.
  for (const side of [-1,1]) {
    for (let j=0;j<78;j++) {
      const f=j/77, phase=f*2.6+side*.2;
      const hue = (f<.32 || f>.89) ? 4+j%2 : 1+j%3;
      for(let k=0;k<148;k++){
        const u=(k+rand())/148;
        const spread = rand()<.82 ? 1.25 : 6+rand()*20;
        const x=side*(12+u*(305+65*sin(phase))+34*sin(phase+u*7)*sin(u*Math.PI));
        const y=-19+86*cos(u*5.5+phase*1.15)+40*sin(u*12+phase*2)*sin(Math.PI*u)+u*20*side;
        grain(hue,x+normal()*spread,y+normal()*spread,
          .42+rand()*.98, (1-u**1.65)*(.17+rand()*.6));
      }
    }
  }
  // Fine orbital traces, broken up at the edges.
  for(let j=0;j<6700;j++){
    const t=rand()*tau;
    const a=j%4;
    const rad=(a===0?121:a===1?126:97) + (a>1?normal()*17:normal()*.48);
    grain(a===0?4:a===1?5:rand()<.5?2:4,cos(t)*rad, sin(t)*rad-37,
      .5+rand()*1.1,.19+rand()*.53);
  }
  for (let j=0;j<1700;j++){
    const x=normal()*155, y=normal()*78;
    grain(j%2?4:1,x,y,.55+rand()*1.8,rand()*.62);
  }
  // Each grain has a fixed location on one of the three small diamonds.
  for (const layer of layers) for(const p of layer) {
    const theta=rand()*tau;
    const r=7/(Math.abs(cos(theta))+Math.abs(sin(theta)));
    p.endX = (Math.floor(rand()*3)-1)*15+cos(theta)*r;
    p.endY = sin(theta)*r;
  }

  let width, height, scale, dpr, scroll=0, visible=true, raf=0;
  let last=performance.now(), release=last+280, motion=.88, pointerX=0, pointerY=0;
  function schedule() {
    if(!raf && visible && !document.hidden) raf=requestAnimationFrame(paint);
  }
  function resize(){
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    dpr=Math.min(2,devicePixelRatio||1);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    scale=Math.min(width/492,(height-14)/365,1.6);
    onScroll();
  }
  function onScroll(){
    const rect=panel.getBoundingClientRect();
    visible=rect.bottom>0;
    scroll=reduced.matches?0:Math.min(1, Math.max(0,(-rect.top/rect.height-.10)/.53));
    schedule();
  }
  function disturb(e){
    if(reduced.matches || scroll>.01 || (e.type==='pointermove' && !fine.matches && !e.buttons))return;
    const r=canvas.getBoundingClientRect();
    pointerX=(e.clientX-r.left-width/2)/scale;
    pointerY=(e.clientY-r.top-height/2)/scale;
    release=performance.now()+(e.type==='pointerdown'?380:210);
    schedule();
  }
  function paint(now) {
    raf=0;
    const dt=Math.min(60,Math.max(1,now-last));last=now;
    let target = now<release && scroll===0?1:0;
    motion=reduced.matches?0:motion+(target-motion)*(1-Math.exp(-dt/(target?105:275)));
    if(!target && motion<.004)motion=0;
    panel.classList.toggle('revealed',motion<.24);
    const s=scroll*scroll*(3-2*scroll);
    const travel = Math.max(0,panel.clientHeight-canvas.parentElement.offsetTop-height/2+44);
    canvas.style.pointerEvents=scroll>0?"none":"";canvas.style.transform='translateY('+(travel*s)+'px)';
    ctx.setTransform(dpr,0,0,dpr,width*dpr/2,height*dpr*.512);
    ctx.clearRect(-width,-height,width*2,height*2);
    for (let i=0;i<layers.length;i++){
      ctx.fillStyle=shades[i];
      for(const p of layers[i]){
        const m = Math.max(0,(motion-p.delay)/(1-p.delay));
        const dx=p.x-pointerX, dy=p.y-pointerY;
        const pull = 2450*m/(dx*dx+dy*dy+1450);
        const x=(p.x+p.dx*m+dx*pull)*scale*(1-s)+p.endX*s;
        const y=(p.y+p.dy*m+dy*pull)*scale*(1-s)+p.endY*s;
        const edge=Math.max(0,Math.min(1,(height*.48-Math.abs(y))/(height*.12)));
        const size=p.size*Math.max(.82,scale)*(1-.43*s);
        ctx.globalAlpha=p.alpha*(1-m*.41)*(1-s*.98)*(1-motion*(1-edge));
        ctx.fillRect(x,y,size,size);
      }
    }
    panel.classList.add('rendered');
    if(motion && scroll<1) schedule();
  }
  canvas.addEventListener('pointermove',disturb);
  canvas.addEventListener('pointerdown',disturb);
  window.addEventListener('resize',resize);
  window.addEventListener('scroll',onScroll,{passive:true});
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',onScroll);
  resize();
})();
