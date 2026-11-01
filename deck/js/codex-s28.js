/* s28 only: each step unfolds a different source document from its marquee. */
(() => {
  const base=SCENES['teacher-change'];
  if(!base)return;
  const docs=[
    {src:'assets/docs/DOC12.png',name:'공동 지도안 · 11쪽',topic:'역할을 함께 정하다',detail:'과학과 국어의 Co-teaching 역할 분담',w:1240,h:1753,x:.14,y:.21,crop:.72},
    {src:'assets/docs/DOC15.png',name:'교차컨설팅 일지 · 9월 16일',topic:'질문을 자료에 붙이다',detail:'실제 센서 그래프와 AI 대화로 질문 연습',w:1240,h:1754,x:.10,y:.68,crop:.80},
    {src:'assets/docs/codex-s28-cue.png',name:'최종 공동 큐시트 · 1쪽',topic:'발표와 질문의 순서를 정하다',detail:'발표 3개 조 → 전체 질의응답 → 질문 정리',w:2200,h:1556,x:.035,y:.29,crop:.46}
  ];
  SCENES['teacher-change']=c=>{
    const steps=base(c)||[]; if(c.el.id!=='s28')return steps;
    const el=c.el,track=el.querySelector('.marquee-track');
    const thumbs=[...track.querySelectorAll('img')];
    thumbs.forEach((img,i)=>{img.src=docs[i%3].src;img.alt=docs[i%3].name;});
    const stage=document.createElement('div');stage.className='codex28-stage';
    const panels=docs.map((d,i)=>{
      const panel=document.createElement('figure');panel.className='codex28-document';
      const width=1108/d.crop;
      panel.innerHTML=`<figcaption><b>0${i+1}</b> ${d.name}</figcaption><div class="codex28-crop"><img src="${d.src}" alt="${d.detail}" style="width:${width}px;height:${width*d.h/d.w}px;left:${-d.x*width}px;top:${-d.y*width*d.h/d.w}px"></div><p>${d.detail}</p>`;
      stage.append(panel);return panel;
    });
    el.append(stage);
    const label=document.createElement('div');label.className='codex28-topic';
    el.append(label);
    let active;
    c.onLeave(()=>active?.kill());
    return steps.map((fn,i)=>x=>{
      if(active)active.progress(1).kill();
      const original=fn(x),tl=gsap.timeline(),panel=panels[i];
      label.textContent=docs[i].topic;
      const selected=thumbs.filter((_,j)=>j%3===i).find(img=>{
        const r=img.getBoundingClientRect(),t=track.parentElement.getBoundingClientRect();return r.left>=Math.max(t.left,stage.getBoundingClientRect().left)&&r.right<=t.right;
      })||thumbs[i];
      // The starting transform is measured from an actual visible marquee thumbnail.
      const from=selected.getBoundingClientRect(),to=stage.getBoundingClientRect();
      const scale=el.getBoundingClientRect().width/1920;
      tl.set(panels.filter(p=>p!==panel),{autoAlpha:0},0);
      tl.fromTo(panel,{autoAlpha:0,x:(from.left-to.left)/scale,y:(from.top-to.top)/scale,scale:.15,rotation:-5,transformOrigin:'0 0'},
        {autoAlpha:1,x:0,y:0,scale:1,rotation:0,duration:1.05,ease:'power3.inOut'},.08);
      tl.fromTo(label,{autoAlpha:0,y:20},{autoAlpha:1,y:0,duration:.5},.5);
      tl.fromTo(panel.querySelector('figcaption'),{backgroundColor:'#d6a84a'},{backgroundColor:i===1?'#e2725b':'#1f5c5a',duration:.7},.85);
      if(original?.add){original.add(tl,0);active=original;}else active=tl;
      return active;
    });
  };
})();
