(() => {
  const filters=document.querySelector('.filters');
  if(filters){
    filters.hidden=false;
    filters.addEventListener('click',event=>{
      if(!event.target.matches('button'))return;
      const type=event.target.value;
      for(const item of filters.children) item.setAttribute('aria-pressed',item===event.target);
      let count=0;
      for(const article of document.querySelectorAll('[data-type]')){
        article.hidden=type!=='All' && !article.dataset.type.split(' ').includes(type);
        if(!article.hidden) count++;
      }
      document.querySelector('[role="status"]').textContent=count+' projects shown';
    });
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const site=document.querySelector('.spatial-preview');
  if(site){
    drawSite(site);
    site.onpointermove=e=>{
      if(reduced.matches || e.pointerType!=='mouse')return;
      drawSite(site,'yarchen',-1,-.48+(e.offsetX/site.clientWidth-.5)*1.5);
    };
    site.onpointerleave=()=>drawSite(site);
  }
  const canvas=document.querySelector('.diffusion-preview');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const portrait=new Image();
  portrait.onload=()=>{
    const {width:w,height:h}=canvas;
    const source=document.createElement('canvas');
    source.width=w;source.height=h;
    const sample=source.getContext('2d');
    sample.drawImage(portrait,25,35,800,500,0,0,w,h);
    const pixels=sample.getImageData(0,0,w,h).data;
    const dots=[];
    for(let y=0;y<h;y+=4) for(let x=0;x<w;x+=4){
      const k=(y*w+x)*4;
      if(pixels[k]+pixels[k+1]+pixels[k+2]<100) continue;
      const r=Math.random(),phi=Math.random()*6.283;
      const l=r**5*110+2;
      dots.push([x,y,'rgb('+[pixels[k],pixels[k+1],pixels[k+2]].join(',')+')',l*Math.cos(phi),l*Math.sin(phi)]);
    }
    function frame(f){
      ctx.fillStyle='#0c0b11';ctx.fillRect(0,0,w,h);
      for(const [x,y,col,dx,dy] of dots){
        ctx.fillStyle=col;ctx.fillRect(x+dx*f,y+dy*f,3.1,3.1);
      }
    }
    frame(.72);
    canvas.onpointermove=e=>{
      if(!reduced.matches && e.pointerType==='mouse') frame(.05+e.offsetX/canvas.clientWidth*2.7);
    };
    canvas.onpointerleave=()=>frame(.72);
  };
  portrait.src='images/portrait.jpg';
})();
