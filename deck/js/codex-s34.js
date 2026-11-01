/* s34 only: separated outgoing / incoming routes, 5.6 seconds per route. */
(() => {
  const base=SCENES['exchange-next']; if(!base)return;
  const NS='http://www.w3.org/2000/svg';
  SCENES['exchange-next']=c=>{
    const steps=base(c)||[];if(c.el.id!=='s34')return steps;
    const el=c.el, stage=el.querySelector('.network-stage');
    const nodes=[...stage.querySelectorAll('.network-node')];
    const svg=document.createElementNS(NS,'svg');
    svg.setAttribute('class','cx34-laser');svg.setAttribute('viewBox','0 0 1712 680');
    const routes=['M480 310 C580 310 610 185 856 185 S1130 310 1230 310','M1230 310 C1130 310 1100 455 856 455 S580 310 480 310'];
    svg.innerHTML=`<defs><filter id="cx34-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7"/></filter><marker id="cx34-tip" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto"><path d="M1 1L10 6L1 11" fill="none" stroke="#1f5c5a" stroke-width="2"/></marker></defs>`+routes.map((d,i)=>`<g class="cx34-route" data-route="${i}"><path class="cx34-track" d="${d}" marker-end="url(#cx34-tip)"/><path class="cx34-tail" d="${d}"/><path class="cx34-core" d="${d}"/><circle class="cx34-head" r="11"/></g>`).join('');
    stage.prepend(svg);
    const label=document.createElement('p');label.className='cx34-caption';stage.append(label);
    const groups=[...svg.querySelectorAll('.cx34-route')];
    let loop, transition; const stop=()=>{loop?.kill();loop=null;};
    c.onLeave(()=>{stop();transition?.kill();});
    function renderRoute(index,p){
      const g=groups[index],path=g.querySelector('.cx34-core'),tail=g.querySelector('.cx34-tail'),head=g.querySelector('.cx34-head');
      const length=path.getTotalLength(),trail=200,travel=length*p;
      for(const item of [path,tail]){item.style.strokeDasharray=`${trail} ${length+trail}`;item.style.strokeDashoffset=String(trail-travel);}
      const point=path.getPointAtLength(travel);head.setAttribute('cx',point.x);head.setAttribute('cy',point.y);
    }
    function start(which,instant){
      stop();
      const moving=groups.flatMap(g=>[...g.querySelectorAll('.cx34-tail,.cx34-core,.cx34-head')]);
      gsap.set(moving,{autoAlpha:0});
      which.forEach(i=>{renderRoute(i,instant?1:0);});
      if(instant)return;
      loop=gsap.timeline({repeat:-1,repeatDelay:.35});
      which.forEach(i=>{
        const cursor={p:0},g=groups[i],glow=[...g.querySelectorAll('.cx34-tail,.cx34-core,.cx34-head')];
        loop.set(glow,{autoAlpha:1}).fromTo(cursor,{p:0},{p:1,duration:5.6,ease:'none',onUpdate:()=>renderRoute(i,cursor.p)})
          .to(glow,{autoAlpha:0,duration:.25});
      });
    }
    return steps.map((fn,i)=>x=>{
      stop();transition?.kill();
      const r=fn(x),tl=gsap.timeline();el.dataset.cx34Step=String(i);
      label.textContent=['질문 · 교실 → 미국 학교','답신 · 미국 학교 → 교실','질문과 답신 · 양방향으로 이어 가기'][i];
      const which=i===2?[0,1]:[i];
      tl.to(nodes,{rotation:0,scale:1,opacity:1,color:'#1f5c5a',backgroundColor:'#fffdf8',borderColor:'#c8cbbd',duration:x.instant?0:.5},0);
      tl.to(nodes[i===0?2:i===1?3:1],{backgroundColor:i===1?'#1f5c5a':'#e2725b',color:'#fffdf8',borderColor:i===1?'#1f5c5a':'#e2725b',duration:x.instant?0:.5},0);
      if(i===2)tl.to(nodes[0],{backgroundColor:'#1f5c5a',color:'#fffdf8',duration:x.instant?0:.5},0);
      groups.forEach((g,j)=>tl.to(g,{opacity:which.includes(j)?1:.12,duration:x.instant?0:.4},0));
      tl.call(()=>start(which,x.instant||matchMedia('(prefers-reduced-motion: reduce)').matches),null,0);
      if(r&&typeof r.add==='function'){r.add(tl,0);transition=r;return r;}transition=tl;return tl;
    });
  };
})();
