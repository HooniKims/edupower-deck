/* Paper backgrounds: local-only ambient motion, independent of scene choreography. */
(() => {
  const palette=['#1f5c5a','#6f7f62','#e2725b','#d6a84a'];
  window.PaperBackground={
    mount(slide,{instant=false}={}) {
      const layer=slide.querySelector('.bg-motion');
      if(!layer)return ()=>{};
      const number=Number(slide.id.replace(/\D/g,''))||1;
      const kind=layer.dataset.kind||slide.dataset.bgKind||['flow','network','mesh','wave'][(number-1)%4];
      layer.dataset.kind=kind;
      const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;canvas.className='bg-canvas';
      const light=document.createElement('i');light.className='bg-light';
      const fibers=document.createElement('i');fibers.className='bg-fibers';
      const grain=document.createElement('i');grain.className='bg-grain';
      if(layer.dataset.poster){
        const poster=document.createElement('img');poster.className='bg-poster';poster.alt='';poster.src=layer.dataset.poster;layer.append(poster);layer.classList.add('has-poster');
      }
      layer.append(canvas,light,fibers,grain);
      const ctx=canvas.getContext('2d');
      const reduce=matchMedia('(prefers-reduced-motion: reduce)');
      let disposed=false,raf=0,elapsed=number*1.13,last=0,video=null;
      const seed=i=>{const v=Math.sin((i+1)*127.1+number*311.7)*43758.5453;return v-Math.floor(v);};
      const nodes=Array.from({length:28},(_,i)=>({x:seed(i)*960,y:seed(i+50)*540,r:1.4+seed(i+100)*3,phase:seed(i+150)*6.28}));
      function draw(t){
        if(!ctx)return;ctx.clearRect(0,0,960,540);ctx.lineWidth=.65;
        if(kind==='flow'){
          for(let j=0;j<17;j++){
            ctx.beginPath();ctx.strokeStyle=palette[j%4];
            for(let x=-20;x<=980;x+=12){const y=70+j*29+Math.sin(x/180+t*.22+j*.35)*29+Math.cos(x/270-t*.18)*20;x===-20?ctx.moveTo(x,y):ctx.lineTo(x,y);}
            ctx.stroke();
          }
          for(let i=0;i<6;i++){ctx.save();ctx.translate(seed(i)*960+Math.sin(t*.14+i)*22,seed(i+20)*540+Math.cos(t*.17+i)*18);ctx.rotate(Math.sin(t*.09+i)*.2);ctx.fillStyle=palette[i%4];ctx.globalAlpha=.4;ctx.fillRect(-8,-13,16,26);ctx.restore();}
        }else if(kind==='network'){
          const moved=nodes.map(n=>({...n,x:n.x+Math.sin(t*.15+n.phase)*22,y:n.y+Math.cos(t*.13+n.phase)*19}));
          moved.forEach((n,i)=>{ctx.fillStyle=palette[i%4];ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,Math.PI*2);ctx.fill();moved.slice(i+1).forEach(m=>{const d=Math.hypot(n.x-m.x,n.y-m.y);if(d<160){ctx.globalAlpha=(1-d/160)*.7;ctx.strokeStyle='#6f7f62';ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.lineTo(m.x,m.y);ctx.stroke();ctx.globalAlpha=1;}});});
        }else if(kind==='mesh'){
          for(let i=0;i<4;i++){const x=180+i*210+Math.sin(t*.11+i)*100,y=260+Math.cos(t*.14+i*1.7)*140,g=ctx.createRadialGradient(x,y,0,x,y,300);g.addColorStop(0,palette[i]+'70');g.addColorStop(1,palette[i]+'00');ctx.fillStyle=g;ctx.fillRect(0,0,960,540);}
          ctx.strokeStyle='#6f7f62';ctx.globalAlpha=.5;for(let i=0;i<8;i++){ctx.beginPath();ctx.ellipse(680,290,110+i*22,85+i*18,t*.018,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=1;
        }else{
          ctx.strokeStyle='#6f7f62';ctx.globalAlpha=.45;
          for(let x=20;x<960;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,540);ctx.stroke();}
          for(let y=20;y<540;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(960,y);ctx.stroke();}
          ctx.globalAlpha=1;
          for(let row=0;row<8;row++){ctx.beginPath();ctx.strokeStyle=palette[row%4];for(let x=0;x<=960;x+=8){const y=160+row*30+Math.sin(x*.012-t*.32+row*.5)*25;x?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}
        }
        layer.dataset.frame=String(Math.round(t*100));
      }
      function frame(now){if(disposed||reduce.matches||instant||document.hidden)return;if(!last||now-last>=16){elapsed+=(last?(now-last):16)/1000;last=now;draw(elapsed);}raf=requestAnimationFrame(frame);}
      function stop(){cancelAnimationFrame(raf);last=0;video?.pause();layer.dataset.running='false';}
      function start(){stop();draw(elapsed);if(disposed||reduce.matches||instant||document.hidden)return;layer.dataset.running='true';raf=requestAnimationFrame(frame);video?.play().catch(()=>{layer.classList.remove('has-video');});}
      if(layer.dataset.video){
        video=document.createElement('video');video.className='bg-video';video.muted=true;video.loop=true;video.playsInline=true;video.preload='metadata';video.setAttribute('aria-hidden','true');video.src=layer.dataset.video;if(layer.dataset.poster)video.poster=layer.dataset.poster;
        video.addEventListener('loadeddata',()=>{if(!disposed)layer.classList.add('has-video');},{once:true});
        video.addEventListener('error',()=>layer.classList.remove('has-video'),{once:true});layer.prepend(video);
      }
      reduce.addEventListener('change',start);document.addEventListener('visibilitychange',start);start();
      return ()=>{disposed=true;stop();reduce.removeEventListener('change',start);document.removeEventListener('visibilitychange',start);video?.removeAttribute('src');layer.replaceChildren();};
    }
  };
})();
