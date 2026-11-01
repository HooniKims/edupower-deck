/* s32 only: DOC19 original pixels, calibrated on the 1950 × 2170 source. */
(() => {
  const base = SCENES['next-question'];
  if (!base) return;
  SCENES['next-question'] = c => {
    const steps = base(c) || [];
    if (c.el.id !== 's32') return steps;
    const el = c.el;
    const panel = document.createElement('div');
    panel.className = 'codex32';
    panel.innerHTML = `<div class="cx32-flow">
      <div class="cx32-card"><small>01 · 준비한 질문</small><strong>질문을 읽는 경험</strong></div>
      <span class="cx32-arrow">→</span>
      <div class="cx32-card"><small>02 · 답변을 들은 뒤</small><strong>스스로 묻는 경험</strong></div>
      <span class="cx32-arrow">→</span>
      <div class="cx32-card"><small>03 · 개별 기록</small><strong>모두의 질문과 메모</strong></div>
    </div><div class="cx32-doc"><div class="cx32-doc-title">김형훈 수업 성찰 <span>개선해야 할 점</span></div>
      <div class="cx32-viewport"><div class="cx32-camera"><img src="assets/docs/DOC19.png" alt="김형훈 성찰 원문: 준비한 질문에서 출발하여 답변을 듣고 생긴 자기 질문을 한 가지 덧붙이게 하겠다.">
      <i class="cx32-hl" data-line="prepared"></i><i class="cx32-hl" data-line="own"></i><i class="cx32-hl" data-line="experience"></i><i class="cx32-hl" data-line="records"></i><i class="cx32-hl" data-line="writing"></i>
      </div></div></div>`;
    el.appendChild(panel);
    const cards = [...panel.querySelectorAll('.cx32-card')];
    const arrows = [...panel.querySelectorAll('.cx32-arrow')];
    const cam = panel.querySelector('.cx32-camera');
    const highlights = [...panel.querySelectorAll('.cx32-hl')];
    // Rectangles in original DOC19 image coordinates; no synthetic replacement text.
    const rects = [[335,1590,488,43],[826,1590,1095,43],[294,1649,1425,43],[335,1824,1583,43],[294,1883,1520,43]];
    highlights.forEach((h,i)=>Object.assign(h.style,{left:rects[i][0]+'px',top:rects[i][1]+'px',width:rects[i][2]+'px',height:rects[i][3]+'px'}));
    let previous;
    c.onLeave(()=>previous?.kill());
    return steps.map((fn,i)=>x=>{
      previous?.kill();
      const r = fn(x), tl = gsap.timeline();
      const duration=x.instant?0:.75;
      panel.dataset.step=String(i);
      tl.to(cards,{autoAlpha:1,y:0,scale:1,backgroundColor:'#fffdf8',color:'#6c7067',borderColor:'#ded9cb',duration},0);
      tl.to(cards[i],{backgroundColor:i===1?'#e2725b':'#1f5c5a',color:'#fffdf8',borderColor:i===1?'#e2725b':'#1f5c5a',scale:1.035,y:-8,duration,ease:'power3.out'},0);
      tl.to(arrows,{opacity:i===0?.18:1,color:i===2?'#1f5c5a':'#e2725b',duration},0);
      tl.to(cards.filter((_,j)=>j>i),{autoAlpha:i===0?.38:.58,duration},0);
      tl.to(highlights,{scaleX:0,duration:x.instant?0:.18},0);
      // Broad context -> same sentence in focus -> individual written records.
      const poses=[{x:-255,y:-1510,scale:.96},{x:-285,y:-1575,scale:1},{x:-255,y:-1745,scale:.96}];
      tl.to(cam,{...poses[i],duration:x.instant?0:1.05,ease:'power3.inOut'},0);
      const selected=i===0?[0]:i===1?[0,1,2]:[3,4];
      selected.forEach((j,k)=>tl.to(highlights[j],{scaleX:1,duration:x.instant?0:.65,ease:'power2.inOut'},x.instant?0:1.05+k*.23));
      if(r && typeof r.add==='function'){r.add(tl,0);previous=r;return r;}
      previous=tl;return tl;
    });
  };
})();
