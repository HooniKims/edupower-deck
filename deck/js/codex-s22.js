/* s22 only: source-table cells travel to their corrected month. */
(() => {
  const base = SCENES['data-compare'];
  if (!base) return;
  SCENES['data-compare'] = c => {
    const steps = base(c) || [];
    if (c.el.id !== 's22') return steps;
    const el = c.el, figures = [...el.querySelectorAll('.morph-media figure')];
    if (figures.length !== 2) return steps;
    const layer = document.createElement('div');
    layer.className = 'codex22-layer';
    layer.innerHTML = '<p class="codex22-note">연평균을 1월로 읽어 밀린 값</p><b class="codex22-stamp">✓ 원자료와 다시 대조</b><span class="codex22-travel-arrow">→</span>';
    el.append(layer);
    const rings = [];
    for (let i = 0; i < 4; i++) {
      const ring = document.createElement('i'); ring.className = 'codex22-error';
      ring.style.top = `${196 + i * 66.667}px`; figures[0].append(ring); rings.push(ring);
    }
    // Native image is 1200 × 750, rendered at 800 × 500.
    // Only PM10 shifted; fog-day values remain unchanged in the source tables.
    const values = [46,41,59,43];
    const tokens = values.map((value, i) => {
      const row = document.createElement('div'); row.className = 'codex22-values';
      row.style.top = `${440 + 196 + i * 66.667}px`;
      row.innerHTML = `<b>${value}</b>`;
      layer.append(row); return row;
    });
    const masks = values.map((_,i) => {
      const mask = document.createElement('div'); mask.className='codex22-mask';
      mask.style.top=`${196+i*66.667}px`; figures[1].append(mask); return mask;
    });
    const stamp=layer.querySelector('.codex22-stamp'), arrow=layer.querySelector('.codex22-travel-arrow');
    const note=layer.querySelector('.codex22-note');
    let active;
    c.onLeave(()=>active?.kill());
    return steps.map((fn,i)=>x=>{
      if(active) active.progress(1).kill();
      const original=fn(x), tl=gsap.timeline();
      if(i===0){
        tl.set([stamp,arrow,...tokens,...masks],{autoAlpha:0},0);
        tl.fromTo(rings,{autoAlpha:0,scale:1.07},{autoAlpha:1,scale:1,duration:.4,stagger:.2,ease:'power2.out'},.35);
        tl.to(figures[0],{borderColor:'#c54b3a',boxShadow:'0 0 0 4px #e2725b55',duration:.4},0);
      } else if(i===1){
        tl.to(rings,{autoAlpha:0,duration:.25},0);
        tl.to(note,{autoAlpha:0,duration:.2},0);
        tl.set(masks,{autoAlpha:1},0);
        tl.set(tokens,{autoAlpha:0},0);
        values.forEach((_,j)=>{
          const at=.3+j*.42;
          tl.fromTo(tokens[j],{x:j===3?0:-912,y:66.667,autoAlpha:0},{x:0,y:0,autoAlpha:1,duration:.95,ease:'power2.inOut'},at);
        });
        tl.fromTo(arrow,{autoAlpha:0,x:-24},{autoAlpha:1,x:24,duration:.65,repeat:2,yoyo:true,ease:'sine.inOut'},.3);
        tl.to(arrow,{autoAlpha:0,duration:.2},2.3);
        tl.to(figures[0],{borderColor:'#dedfd9',boxShadow:'none',duration:.4},0);
        tl.to(figures[1],{borderColor:'#1f5c5a',boxShadow:'0 0 0 5px #1f5c5a44',duration:.5},2.1);
        tl.set([...tokens,...masks],{autoAlpha:0},2.65);
      } else {
        tl.set([...tokens,...masks,arrow,...rings],{autoAlpha:0},0);
        tl.fromTo(stamp,{autoAlpha:0,scale:1.5,rotation:-9},{autoAlpha:1,scale:1,rotation:-2,duration:.55,ease:'back.out(1.7)'},.15);
        tl.to(figures[1],{borderColor:'#1f5c5a',boxShadow:'0 0 0 6px #d6a84a99,0 12px 28px #1f5c5a22',duration:.5},.4);
      }
      if(original?.add){original.add(tl,0);active=original;}else active=tl;
      return active;
    });
  };
})();
