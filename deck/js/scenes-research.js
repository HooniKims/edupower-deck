/* 일반 장면. 발표 내용은 build_deck.py가 JSON/검증 자료에서 렌더한다. */
(() => {
 const names=['doc-focus','doc-score','doc-purpose','doc-lesson','doc-listening','doc-assessment','meeting-cut','consult-cut','reflection-cut','process','timeline-photo','version-path','poster-route','cue-route','photo-collage','sensor-chart','data-compare','comparison','prompt-cards','team-network','student-artifact','teacher-change','asset-package','purpose-matrix','next-question','evidence-level','assessment-next','exchange-next','classroom-next'];
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const has=(el,m)=>JSON.parse(el.dataset.motions||'[]').includes(m);
 function travel(tl,path,dot,progress,duration,at=0){
  if(!path)return;const len=path.getTotalLength(),value={p:0};
  tl.fromTo(path,{strokeDasharray:len,strokeDashoffset:len},{strokeDashoffset:len*(1-progress),duration,ease:'power2.inOut'},at);
  if(dot)tl.to(value,{p:progress,duration,ease:'power2.inOut',onUpdate:()=>{let p=path.getPointAtLength(len*value.p);dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y)}},at);
 }
 function make(c){
  const total=+c.el.dataset.steps||1,name=c.el.dataset.scene;
  if(name==='data-compare'){const note=c.$('.data-note');if(note){const text=note.textContent,track=document.createElement('span');track.className='data-note-track';for(let i=0;i<2;i++){const copy=document.createElement('span');copy.textContent=text;track.append(copy)}note.textContent='';note.append(track)}}
  return Array.from({length:total},(_,step)=>x=>{
   const instant=x.instant||reduce(),d=instant?0:.75,tl=gsap.timeline();
   const entrance=(sel,vars={})=>{let els=x.$$(sel);if(els.length)tl.fromTo(els,{opacity:0,y:40,...vars},{opacity:1,y:0,duration:d,stagger:instant?0:.07,ease:'power3.out'},0)};
   if(step===0){
    entrance('.eyebrow,.headline,.subline');
    const mega=x.$('.mega-key strong');
    if(mega){let value=mega.textContent,match=value.match(/^(\d+(?:\.\d+)?)(.*)$/);if(match&&has(x.el,'Count-up')){let count={n:0};tl.to(count,{n:+match[1],duration:instant?0:1.4,ease:'power2.out',onUpdate:()=>mega.textContent=(match[1].includes('.')?count.n.toFixed(1):Math.round(count.n))+match[2]},0)}else tl.fromTo(mega,{opacity:0,scale:.82,y:35},{opacity:1,scale:1,y:0,duration:d,ease:has(x.el,'Spring')?'elastic.out(1,.6)':'power3.out'},.1)}
    const bg=x.$('.concept-bg');if(bg&&!instant){const t=gsap.fromTo(bg,{scale:1,x:0,y:0},{scale:1.075,x:-18,y:8,duration:24,ease:'sine.inOut',repeat:1,yoyo:true});x.onLeave(()=>t.kill());}
    if(!instant){const layer=x.$('.concept-bg');if(layer){const move=e=>{const r=x.el.getBoundingClientRect(),xx=(e.clientX-r.left)/r.width-.5,yy=(e.clientY-r.top)/r.height-.5;gsap.to(layer,{x:xx*18,y:yy*12,duration:1.2,overwrite:'auto'})};x.el.addEventListener('pointermove',move);x.onLeave(()=>x.el.removeEventListener('pointermove',move));}}
    entrance('.statement-scene article');
    if(x.$('.statement-scene'))tl.fromTo(x.$$('.accent-line'),{scaleX:0},{scaleX:1,duration:d,stagger:.1},.25);
   }
   // 문서 전체(864px 높이) → 본문 영역 2.2배 확대 → 형광펜 → 64px 인용/해설.
   const theater=x.$('.document-theater');
   if(theater){
    const configs=JSON.parse(theater.dataset.focusConfig),cfg=configs[Math.min(step,configs.length-1)],focus=cfg.focus;
    const page=x.$(`.document-page[data-cut="${cfg.cut}"]`),camera=page.querySelector('.document-camera'),mark=page.querySelector('.document-highlight');
    tl.set(x.$$('.document-page'),{autoAlpha:0},0).set(page,{autoAlpha:1},0);
    const w=parseFloat(camera.style.width),h=parseFloat(camera.style.height),left=parseFloat(camera.style.left),top=parseFloat(camera.style.top),scale=cfg.scale||2.2;
    const targetX=505-left-(focus.x+focus.w/2)*w*scale,targetY=432-top-(focus.y+focus.h/2)*h*scale;
    if(step===0)tl.fromTo(camera,{scale:1,x:0,y:0},{scale,x:targetX,y:targetY,duration:d*1.5,ease:'power3.inOut'},instant?0:.55);
    else tl.to(camera,{scale,x:targetX,y:targetY,duration:d,ease:'power3.inOut'},0);
    tl.set(mark,{left:focus.x*w,top:focus.y*h,width:focus.w*w,height:focus.h*h},0);
    tl.fromTo(mark,{scaleX:0},{scaleX:1,duration:d,ease:'power2.out'},instant?0:1.0);
    const quote=x.$(`.quote-card[data-quote="${step}"]`);tl.set(x.$$('.quote-card'),{autoAlpha:0},0);
    if(quote){tl.fromTo(quote,{autoAlpha:0,x:-45,scale:.96},{autoAlpha:1,x:0,scale:1,duration:d,ease:'power3.out'},instant?0:1.1);const chars=x.split(quote.querySelector('p'));tl.fromTo(chars,{opacity:0,y:has(x.el,'Typewriter')?0:15},{opacity:1,y:0,duration:instant?0:.38,stagger:instant?0:has(x.el,'Typewriter')?.024:.008,ease:'power2.out'},instant?0:1.15)}
   }
   if(name==='process'){
    const p=x.$('.travel-path'),dot=x.$('.travel-dot');travel(tl,p,dot,(step+1)/total,d,0);
    if(step===0)entrance('.process-nodes article');
    tl.to(x.$$('.process-branches div,.branch-wire'),{autoAlpha:step>=1?1:.15,duration:d},0);
    tl.to(x.$$('.process-nodes svg'),{scale:step===total-1?1.07:1,duration:d,ease:'back.out(1.5)'},.1);
   }
   if(name==='prompt-cards'){
    const cards=x.$$('.prompt-card'),chosen=Math.min(step,cards.length-1);
    cards.forEach((card,i)=>{let offset=i-chosen;tl.to(card,{x:offset*260,y:offset===0?0:50,scale:offset===0?1.04:.81,rotation:offset*8,rotationY:offset*-9,opacity:offset===0?1:.65,zIndex:i===chosen?12:5-i,duration:d,ease:'power3.inOut'},0);tl.fromTo(card.querySelector('.card-highlight'),{scaleX:0},{scaleX:1,duration:d},.45)});
    if(step===0&&!instant)cards.forEach(card=>{const move=e=>{const r=card.getBoundingClientRect();gsap.to(card,{rotationY:(e.clientX-r.left-r.width/2)/r.width*8,duration:.3})};card.addEventListener('pointermove',move);x.onLeave(()=>card.removeEventListener('pointermove',move))});
   }
   if(name==='version-path'){
    if(step===0)entrance('.revision-pair figure');
    const after=x.$('.revision-after');if(step>0)tl.to(after,{scale:1.045,y:-12,duration:d,ease:'power3.inOut'},0);
    travel(tl,x.$('.travel-path'),x.$('.travel-dot'),(step+1)/total,d,.15);
    tl.fromTo(x.$$('.revision-changes p'),{opacity:.2,y:12},{opacity:1,y:0,duration:d,stagger:.1},.25);
    if(step===1&&after){const title=after.querySelector('figcaption');tl.fromTo(title,{scale:1},{scale:1.08,duration:d,ease:'power3.out'},.1);if(!instant){const original=title.textContent,v={n:0};tl.to(v,{n:original.length,duration:.65,onUpdate:()=>{const n=Math.floor(v.n);title.textContent=original.slice(0,n)+original.slice(n).replace(/\S/g,'·')},onComplete:()=>title.textContent=original},.1)}}
   }
   if(name==='poster-route'){
    if(step===0)entrance('.poster-hero');
    const facts=x.$$('.poster-facts p');facts.forEach((f,i)=>tl.to(f,{opacity:i<=step?1:.2,x:i<=step?0:50,duration:d},.1));
    tl.to(x.$('.poster-hero img'),{scale:1+step*.04,y:-step*10,duration:d},0);
   }
   if(name==='cue-route'){
    const track=x.$('.cue-track'),window=x.$('.cue-window'),nodes=x.$$('.cue-node');
    if(step===0)entrance('.cue-node');
    const shift=Math.max(0,2500-1712)*step/Math.max(1,total-1);tl.to(track,{x:-shift,duration:d*1.3,ease:'power3.inOut'},0);
    const chosen=Math.round(step*(nodes.length-1)/Math.max(1,total-1));nodes.forEach((node,i)=>tl.to(node,{opacity:i===chosen?1:.7,scale:i===chosen?1.035:1,duration:d},0));
   }
   if(name==='data-compare'){
    if(step===0){entrance('.data-comparison figure');if(!instant){const track=x.$('.data-note-track');const loop=gsap.to(track,{xPercent:-50,duration:35,repeat:-1,ease:'none'});x.onLeave(()=>loop.kill());}}
    tl.to(x.$('.after-table'),{opacity:step?1:.3,duration:d},0);
    const arrow=x.$('.correction-arrow path');travel(tl,arrow,null,step?1:0,d,.1);
    if(step)tl.fromTo(arrow,{attr:{d:'M40 75 C300 75 600 75 900 75 M870 55 L900 75 L870 95'}},{attr:{d:'M40 75 C300 75 600 20 900 20 M870 0 L900 20 L870 40'},duration:d,ease:'power2.inOut'},.1);
    const before=x.$('.before-table tbody tr:nth-child(4) td:nth-child(2)'),after=x.$('.after-table tbody tr:nth-child(3) td:nth-child(2)');
    if(before&&after&&step){tl.to(before,{backgroundColor:'#8d2e3b',duration:d},0);tl.fromTo(after,{backgroundColor:'#87422a',y:65},{backgroundColor:'#236350',y:0,duration:d,ease:'power3.inOut'},.2)}
   }
   if(name==='comparison'){
    if(step===0)entrance('.comparison-side');
    const items=x.$$('.sort-item');items.forEach((item,i)=>tl.fromTo(item,{opacity:step?0:.8,x:step?(i<2?220:-220):0,y:step?40:0},{opacity:1,x:0,y:0,duration:d,delay:instant?0:i*.07,ease:'power3.out'},.1));
    tl.fromTo(x.$$('.classification span'),{scale:.85,opacity:0},{scale:1,opacity:1,duration:d,stagger:.15},.25);
   }
   if(name==='purpose-matrix'){
    const rows=x.$$('.purpose-row'),checks=x.$$('.row-check path');
    if(step===0){tl.set(x.$$('.evidence-chip'),{autoAlpha:0});checks.forEach(p=>{let l=p.getTotalLength();tl.set(p,{strokeDasharray:l,strokeDashoffset:l})});tl.set(x.$('.matrix-complete'),{autoAlpha:0});}
    // 행은 모두 유지하고 근거 칩과 체크만 누적한다.
    const row=rows[step];if(row){tl.fromTo(row.querySelector('.evidence-chip'),{autoAlpha:0,x:120,scale:.92},{autoAlpha:1,x:0,scale:1,duration:d,ease:'power3.out'},0);const check=row.querySelector('.row-check path');tl.to(check,{strokeDashoffset:0,duration:d},.3);tl.fromTo(row,{backgroundColor:'#213c48'},{backgroundColor:'#0c1a2b',duration:d*1.6},0)}
    if(step===total-1){tl.to(x.$$('.row-check'),{scale:1.22,filter:'drop-shadow(0 0 12px #b7ff9a)',duration:d*.6,yoyo:true,repeat:instant?0:1},.5);tl.to(x.$('.matrix-complete'),{autoAlpha:1,duration:d},.4)}
   }
   if(name==='photo-collage'||name==='timeline-photo'){
    if(step===0){const figures=x.$$('.photo-mosaic figure');tl.fromTo(figures,{clipPath:'inset(0 100% 0 0)',opacity:0},{clipPath:'inset(0 0 0 0)',opacity:1,duration:d,stagger:instant?0:.12},.1);
     // PNG/JPEG 본체는 최종 상태에서도 항상 보인다. 마스크는 래퍼에만 적용한다.
     tl.set(x.$$('.photo-mosaic img'),{opacity:1,visibility:'visible'},0);
     if(!instant){const kb=gsap.fromTo(x.$$('.photo-mosaic img'),{scale:1},{scale:1.065,duration:16,ease:'none'});x.onLeave(()=>kb.kill());}}
    if(step===total-1)tl.set(x.$$('.photo-mosaic figure'),{clipPath:'inset(0 0 0 0)',opacity:1,visibility:'visible'},0);
   }
   if(name==='sensor-chart'&&step===0){
    for(const line of x.$$('.chart-line'))travel(tl,line,null,1,instant?0:1.8,.1);
    for(const counter of x.$$('.count')){let v={n:0};tl.to(v,{n:+counter.dataset.to,duration:instant?0:1.3,onUpdate:()=>counter.textContent=Math.round(v.n)},.1)}
   }
   if(name==='asset-package'){
    if(step===0)entrance('.asset-shelf article');
    const items=x.$$('.asset-shelf article');items.forEach((item,i)=>tl.to(item,{y:i%total===step?-15:0,borderColor:i%total===step?'#ffb35c':'#b7c6dc44',duration:d},.1));
   }
   if(instant)tl.progress(1);return tl;
  });
 }
 names.forEach(name=>SCENES[name]=make);
})();
