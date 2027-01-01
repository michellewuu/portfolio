// Small orthographic studies for the index and each field record.
// No textures, image requests, WebGL context or A-Frame boot on the homepage.
const drawSite = (() => {
  const cache = {};
  const focus = {
    yarchen:[[-2.62,.42,-.52,4.55],[1.52,.78,-1.4,3.1],[2.62,.71,.48,3.46]],
    temple:[[-2,1,-1.5,3.7],[-1.36,.45,1.22,3.95],[2.36,.69,.21,4.34]]
  };
  function shapes(site){
    if (cache[site]) return cache[site];
    const shapes = [];
    buildSite(site,(tag,attrs) => shapes.push(attrs));
    return cache[site]=shapes;
  }
  const tint=(color,gain)=>{
    const n=parseInt(color.slice(1),16);
    return 'rgb('+[16,8,0].map(k=>Math.min(255,Math.round(((n>>k)&255)*gain))).join(',')+')';
  };
  return function drawSite(canvas,site='yarchen',detail=-1,angle=-.48,zoom=1,selected=-1){
    const ctx=canvas.getContext('2d');
    const {width:w,height:h}=canvas;
    const [ox,oy,oz,span]=focus[site][detail]||[0,.48,0,12.9];
    const scale=Math.min(w,h*1.65)/span*zoom;
    const c=Math.cos(angle),s=Math.sin(angle);
    const project=([x,y,z])=>[w/2+((x-ox)*c-(z-oz)*s)*scale,h/2+(((z-oz)*c+(x-ox)*s)*.56-(y-oy)*.83)*scale];
    const depth=([x,y,z])=>x*s*.83+z*c*.83+y*.56;
    const bg=ctx.createRadialGradient(w*.47,h*.32,0,w*.5,h*.5,w*.76);
    bg.addColorStop(0,'#455245');bg.addColorStop(1,'#141c18');
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#c2bc9021';ctx.lineWidth=.75;
    for(let i=-18;i<=18;i++){
      for(const endpoints of [[[i,0,-18],[i,0,18]],[[-18,0,i],[18,0,i]]]){
        ctx.beginPath();ctx.moveTo(...project(endpoints[0]));ctx.lineTo(...project(endpoints[1]));ctx.stroke();
      }
    }
    const faces=[];
    function face(points,color,order){
      faces.push({points,color,order});
    }
    shapes(site).forEach((obj,index)=>{
      const [x,y,z]=obj.position;
      const a=(obj.width||obj.radius*1.5)/2,b=(obj.height||obj.radius*1.6)/2,d=(obj.depth||obj.radius*1.5)/2;
      const color=obj.color;
      const ring=dy=>[[-a,-d],[a,-d],[a,d],[-a,d]].map(([i,k])=>[x+i,y+dy,z+k]);
      const hi=ring(b),lo=ring(-b);
      const order=index<2?-300+index:depth(obj.position)-.6*(a+d)+b*.1;
      const front=c>=0?2:0;
      face([lo[front],lo[front+1],hi[front+1],hi[front]],tint(color,1.03),order);
      const n=s<0?3:1;
      face([lo[n],lo[(n+1)%4],hi[(n+1)%4],hi[n]],tint(color,.71),order);
      face(hi,tint(color,1.32),order);
    });
    faces.sort((a,b)=>a.order-b.order);
    for(const face of faces){
      ctx.fillStyle=face.color;
      ctx.beginPath();face.points.forEach(pt=>ctx.lineTo(...project(pt)));ctx.closePath();ctx.fill();
      ctx.strokeStyle='#23261744';ctx.stroke();
    }
    const markers=[];
    if(detail<0) for(const [x,y,z] of focus[site]){
      const [u,v]=project([x,y+.58,z]);
      ctx.strokeStyle='#f8cb78';ctx.lineWidth=w*.002;ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u,v-.065*h);ctx.stroke();
      ctx.fillStyle=selected===markers.length?'#fff1cc':'#ffc671';
      ctx.beginPath();ctx.arc(u,v-.065*h,w*.011,0,Math.PI*2);ctx.fill();
      if(selected===markers.length){ctx.beginPath();ctx.arc(u,v-.065*h,w*.017,0,Math.PI*2);ctx.stroke();}
      markers.push([u,v-.065*h]);
    }
    return markers;
  };
})();
