// Reverse Diffusion, adapted from Michelle Wu's webcam sketch for p5.js.
// A visual study of noise schedules. The target states are known in advance.
new p5(p => {
  const W=640, H=480, T=140, STRIDE=5, LIMIT=2000;
  const get=id=>document.getElementById(id);
  const play=get('play'), camera=get('camera'), slider=get('noise');
  let sample, layer, video, stream, request=0;
  let points=[], xs,ys, step=0,direction=1, hold=14, mono=false;
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const message=text=>{get('message').textContent=text;};
  const stats=()=>message((stream?'Camera':'Sample portrait')+' · '+points.length.toLocaleString('en-US')+' particles');
  p.preload=()=>{
    sample=p.loadImage('../images/portrait.jpg',()=>{},()=>message('The sample could not load. Try reloading the page.'));
  };
  p.setup=()=>{
    p.pixelDensity(1);
    p.createCanvas(W,H).parent('screen');
    p.frameRate(30);
    layer=p.createGraphics(W,H);
    layer.pixelDensity(1);
    video=document.createElement('video');
    video.muted=true;video.playsInline=true;
    if(sample.width>1) rebuild(false);
    for(const id of ['play','again','noise','camera'])get(id).disabled=false;
    play.onclick=()=>toggle(!playing);
    get('again').onclick=()=>{seek(T-1);hold=0;direction=-1;toggle(true);};
    slider.oninput=()=>{toggle(false);seek(Number(slider.value));};
    get('tone').onclick=()=>{
      mono=!mono;get('tone').setAttribute('aria-pressed',mono);
      get('tone').textContent=mono?'Restore color':'Monochrome';seek(step);
    };
    camera.onclick=()=>stream?stopCamera():useCamera();
    window.addEventListener('pagehide',()=>stopCamera(false));
    window.addEventListener('pageshow',e=>{if(e.persisted)stopCamera();});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden && (stream || camera.disabled)) stopCamera();
    });
    toggle(playing);
  };
  function toggle(run){
    playing=run;play.textContent=run?'Pause':'Play';
    if(run)p.loop();else {p.noLoop();p.redraw();}
  }
  function stopCamera(restore=true){
    request++;
    if(stream) stream.getTracks().forEach(track=>track.stop());
    video.srcObject=null;stream=null;
    camera.disabled=false;camera.textContent='Use camera';
    if(restore){rebuild(false);seek(0);}
  }
  async function useCamera(){
    if(!navigator.mediaDevices?.getUserMedia){
      message('Camera needs HTTPS or localhost. The sample still works.');return;
    }
    camera.disabled=true;
    message('Waiting for camera access…');
    const id=++request;
    try{
      const next=await navigator.mediaDevices.getUserMedia({video:{width:W,height:H,facingMode:'user'},audio:false});
      if(request!==id){next.getTracks().forEach(t=>t.stop());return;}
      stream=next;video.srcObject=stream;
      stream.getVideoTracks()[0].onended=()=>{if(id===request)stopCamera();};
      await video.play();
      if(id!==request)return;
      camera.disabled=false;camera.textContent='Use sample';
      rebuild(true);seek(T-1);direction=-1;toggle(true);
    }catch{
      if(id!==request)return;
      stopCamera();message('Camera unavailable. Using the sample portrait.');
    }
  }
  function rebuild(live){
    const ctx=layer.drawingContext;
    ctx.save();
    if(live){
      ctx.translate(W,0);ctx.scale(-1,1);
      const w=video.videoWidth,h=video.videoHeight;
      const scale=Math.max(W/w,H/h);
      ctx.drawImage(video,(W-w*scale)/2,(H-h*scale)/2,w*scale,h*scale);
    }else{
      layer.image(sample,0,0,W,H,0,0,sample.width,sample.width*H/W);
    }
    ctx.restore();
    layer.loadPixels();
    const candidates=[];
    for(let y=0;y<H;y+=STRIDE) for(let x=0;x<W;x+=STRIDE){
      const i=4*(y*W+x), c=layer.pixels;
      if(.299*c[i]+.587*c[i+1]+.114*c[i+2]>80){
        candidates.push({x,y,vx:0,vy:0,color:'rgb('+[c[i],c[i+1],c[i+2]].join(',')+')'});
      }
    }
    // Stratified sampling retains the bottom of a bright frame too.
    const n=Math.min(LIMIT,candidates.length);
    points=Array.from({length:n},(_,i)=>candidates[Math.floor((i+.5)*candidates.length/n)]);
    xs=new Float32Array(T*n);ys=new Float32Array(T*n);
    points.forEach(({x,y},i)=>{xs[i]=x;ys[i]=y;});
    for(let t=1;t<T;t++){
      const beta=.25+4.75*(t-1)/(T-2);
      for(let k=t*n;k<(t+1)*n;k++){
        xs[k]=xs[k-n]+p.randomGaussian()*beta;
        ys[k]=ys[k-n]+p.randomGaussian()*beta;
      }
    }
    if(n)stats();else message('Too little light. Try facing a window or use the sample.');
    reset();
  }
  function reset(){
    p.background(12,11,17);
    points.forEach((pt,i)=>{
      const k=step*points.length+i;
      pt.x=xs[k];pt.y=ys[k];pt.vx=pt.vy=0;
    });
  }
  function seek(t){
    step=t;hold=0;direction=t===T-1?-1:1;reset();if(!playing)p.redraw();
  }
  p.draw=()=>{
    const ctx=p.drawingContext;
    ctx.fillStyle=playing?'rgba(12,11,17,.17)':'#0c0b11';ctx.fillRect(0,0,W,H);
    ctx.lineWidth=1.55;
    points.forEach((pt,i)=>{
      const k=step*points.length+i;
      const oldX=pt.x,oldY=pt.y;
      if(direction===-1 && playing && step>0){
        const angle=p.noise(pt.x*.004,pt.y*.004,p.frameCount*.004)*Math.PI*8;
        const drift=step/T*.36;
        pt.vx=.72*pt.vx+.16*(xs[k]-pt.x)+drift*Math.cos(angle);
        pt.vy=.72*pt.vy+.16*(ys[k]-pt.y)+drift*Math.sin(angle);
        pt.x+=pt.vx;pt.y+=pt.vy;
      }else{pt.x=xs[k];pt.y=ys[k];}
      ctx.fillStyle=mono?'#faf8ee':pt.color;
      if(direction===-1 && playing){
        ctx.strokeStyle=ctx.fillStyle;ctx.beginPath();ctx.moveTo(oldX,oldY);ctx.lineTo(pt.x,pt.y);ctx.stroke();
      }
      ctx.fillRect(pt.x,pt.y,2.8,2.8);
    });
    slider.value=step;get('value').textContent=step+' / '+(T-1);
    if(!playing || hold-- >0)return;
    if(step===T-1 && direction===1){
      if(stream && video.readyState>=2)rebuild(true);
      direction=-1;hold=12;
    }else if(step===0 && direction===-1){direction=1;hold=32;reset();}
    else step+=direction;
  };
});
