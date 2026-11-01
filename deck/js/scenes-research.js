/* 설계서 02 · 일반 장면 모션. 문구는 생성된 story_data.json 마크업만 사용한다.
 * 시그니처 및 공통 배경은 이 파일에서 수정하지 않는다.
 * 모든 미디어 변형은 빌더의 clip된 media-zone 내부에 한정한다.
 */
(() => {
  'use strict';
  const sceneNames = ['doc-focus','doc-score','doc-purpose','doc-lesson','doc-listening','doc-assessment','meeting-cut','consult-cut','reflection-cut','process','timeline-photo','version-path','poster-route','cue-route','photo-collage','sensor-chart','data-compare','comparison','prompt-cards','team-network','student-artifact','teacher-change','asset-package','purpose-matrix','next-question','evidence-level','assessment-next','exchange-next','classroom-next'];
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = (el, selector) => [...el.querySelectorAll(selector)];
  const one = (el, selector) => el.querySelector(selector);
  const safeSet = (tl, targets, vars, at = 0) => { if (targets && (!Array.isArray(targets) || targets.length)) tl.set(targets, vars, at); };
  const safeTo = (tl, targets, vars, at = 0) => { if (targets && (!Array.isArray(targets) || targets.length)) tl.to(targets, vars, at); };
  const safeFrom = (tl, targets, from, to, at = 0) => { if (targets && (!Array.isArray(targets) || targets.length)) tl.fromTo(targets, from, to, at); };
  function segmentText(el, words = false) {
    if (!el) return [];
    const flag = words ? 'motionWords' : 'motionChars';
    const cls = words ? 'motion-word' : 'motion-char';
    if (el.dataset[flag]) return all(el, '.' + cls);
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes = []; while (walker.nextNode()) textNodes.push(walker.currentNode);
    for (const node of textNodes) {
      const frag = document.createDocumentFragment();
      const parts = words ? node.textContent.split(/(\s+)/) : [...node.textContent];
      for (const part of parts) {
        if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); continue; }
        const span = document.createElement('span'); span.className = cls; span.textContent = part;
        span.style.display = 'inline-block';
        if (words) { span.style.borderRadius = '0.08em'; span.style.backgroundSize = '0% 100%'; span.style.backgroundRepeat = 'no-repeat'; }
        frag.append(span);
      }
      node.replaceWith(frag);
    }
    el.dataset[flag] = '1'; return all(el, '.' + cls);
  }
  function draw(tl, path, amount, duration, at = 0) {
    if (!path || typeof path.getTotalLength !== 'function') return;
    const length = path.getTotalLength();
    if (!Number.isFinite(length) || !length) return;
    tl.fromTo(path, { strokeDasharray:length, strokeDashoffset:length }, { strokeDashoffset:length * (1-amount), duration, ease:'power2.inOut' }, at);
  }
  function travel(tl, path, dot, from, to, duration, at = 0) {
    if (!path || !dot || typeof path.getPointAtLength !== 'function') return;
    const length = path.getTotalLength(), cursor = { p:from };
    tl.to(cursor, { p:to, duration, ease:'power2.inOut', onUpdate:() => {
      const point = path.getPointAtLength(length * cursor.p);
      dot.setAttribute('cx', point.x); dot.setAttribute('cy', point.y);
    } }, at);
  }
  function count(tl, element, duration, at = 0) {
    if (!element) return;
    const target = Number(element.dataset.to ?? element.textContent);
    if (!Number.isFinite(target)) return;
    const original = element.textContent;
    const decimals = String(target).includes('.') ? String(target).split('.')[1].length : 0;
    const value = { n:0 };
    tl.to(value, { n:target, duration, ease:'power2.out', onUpdate:() => { element.textContent = value.n.toFixed(decimals); }, onComplete:() => { element.textContent = original; } }, at);
  }
  function rollingCount(tl, element, duration) {
    if (!element || !duration) return;
    const original = element.textContent;
    if (!/^\d+$/.test(original.trim())) { count(tl,element,duration); return; }
    element.setAttribute('aria-label',original);
    element.replaceChildren();
    for (const [i,digit] of [...original.trim()].entries()) {
      const slot=document.createElement('span'),strip=document.createElement('span');
      slot.className='digit-slot';slot.setAttribute('aria-hidden','true');
      Object.assign(slot.style,{display:'inline-block',height:'1em',width:'.62em',overflow:'hidden',verticalAlign:'baseline',lineHeight:'1'});
      strip.className='digit-strip';Object.assign(strip.style,{display:'block',height:'20em',lineHeight:'1',willChange:'transform'});
      for(let n=0;n<20;n++){const glyph=document.createElement('span');glyph.textContent=String(n%10);Object.assign(glyph.style,{display:'block',height:'1em',lineHeight:'1'});strip.append(glyph);}
      slot.append(strip);element.append(slot);
      tl.fromTo(strip,{y:'0em'},{y:-(10+Number(digit))+'em',duration:duration+i*.12,ease:'expo.inOut'},0);
    }
    tl.call(()=>{element.textContent=original;},null,duration+original.length*.12);
  }
  function weightWave(tl, chars, duration, start=0) {
    if(!chars.length)return;
    safeFrom(tl,chars,{fontWeight:200},{fontWeight:900,duration:duration*.55,stagger:duration?{each:.025,from:'center'}:0,ease:'sine.inOut',yoyo:!!duration,repeat:duration?1:0},start);
    safeSet(tl,chars,{fontWeight:900},start+duration*1.1+(duration?chars.length*.025:0));
  }
  function paperDistortion(tl, el, target, duration) {
    if(!target||!duration)return;
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    const defs=document.createElementNS(ns,'defs'),filter=document.createElementNS(ns,'filter');
    const noise=document.createElementNS(ns,'feTurbulence'),warp=document.createElementNS(ns,'feDisplacementMap');
    const id=el.id+'-paper-warp';filter.id=id;filter.setAttribute('x','-5%');filter.setAttribute('y','-5%');filter.setAttribute('width','110%');filter.setAttribute('height','110%');
    noise.setAttribute('type','fractalNoise');noise.setAttribute('baseFrequency','.009 .035');noise.setAttribute('numOctaves','1');noise.setAttribute('seed','7');noise.setAttribute('result','paperNoise');
    warp.setAttribute('in','SourceGraphic');warp.setAttribute('in2','paperNoise');warp.setAttribute('scale','0');warp.setAttribute('xChannelSelector','R');warp.setAttribute('yChannelSelector','G');
    filter.append(noise,warp);defs.append(filter);svg.append(defs);Object.assign(svg.style,{position:'absolute',width:'0',height:'0',pointerEvents:'none'});svg.setAttribute('aria-hidden','true');el.append(svg);
    tl.set(target,{filter:`url(#${id})`},0).to(warp,{attr:{scale:12},duration:duration*.45,ease:'sine.out'},0).to(warp,{attr:{scale:0},duration:duration*.75,ease:'sine.inOut'},duration*.45).set(target,{filter:'none'},duration*1.2);
  }
  function type(tl, el, duration, at = 0) {
    const chars = segmentText(el);
    safeFrom(tl, chars, { opacity:0 }, { opacity:1, duration:duration ? .05 : 0, stagger:duration ? Math.min(.028,duration/Math.max(1,chars.length)) : 0, ease:'none' }, at);
  }
  function factory(c) {
    const el = c.el, layout = el.dataset.layout || 'T1';
    const total = Math.max(1, Number(el.dataset.steps) || 1);
    let ambientStarted = false, disposed = false, maskPlaybackAllowed = false, maskGeneration = 0;
    const running = new Set();
    c.onLeave(() => { disposed = true; for (const tween of running) tween.kill(); running.clear(); });
    const own = tween => { running.add(tween); const complete=tween.eventCallback('onComplete'); tween.eventCallback('onComplete',function(){running.delete(tween);if(complete)complete.call(this);}); return tween; };
    // The video remains invisible until a valid alpha text mask and decoded frame exist.
    // Canvas is an offscreen mask generator; the original PA04 text is never removed.
    const maskVideos=all(el,'video.mask-video');
    function hideMaskVideo(video) {video.pause();video.style.opacity='0';}
    function drawVideoMask(video) {
      const word=video.closest('.mask-word');
      if(!word||disposed||!maskPlaybackAllowed||reduced()||video.readyState<2){hideMaskVideo(video);return false;}
      const width=word.clientWidth,height=word.clientHeight;if(!width||!height)return false;
      const style=getComputedStyle(word),size=parseFloat(style.fontSize)||400;
      const canvas=document.createElement('canvas'),ratio=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.ceil(width*ratio);canvas.height=Math.ceil(height*ratio);
      const ctx=canvas.getContext('2d');if(!ctx)return false;
      ctx.scale(ratio,ratio);ctx.clearRect(0,0,width,height);ctx.fillStyle='#fff';
      ctx.font=`${style.fontWeight||900} ${size}px ${style.fontFamily||'Pretendard, sans-serif'}`;
      ctx.textAlign='left';ctx.textBaseline='alphabetic';
      const text=video.dataset.maskText||word.textContent.trim();
      const spacing=parseFloat(style.letterSpacing)||0,chars=[...text],metrics=ctx.measureText(text);
      const ascent=metrics.fontBoundingBoxAscent??metrics.actualBoundingBoxAscent??size*.8;
      const descent=metrics.fontBoundingBoxDescent??metrics.actualBoundingBoxDescent??size*.2;
      const baseline=(height-ascent-descent)/2+ascent;
      const advances=chars.map(ch=>ctx.measureText(ch).width),length=advances.reduce((a,b)=>a+b,0)+spacing*Math.max(0,chars.length-1);
      let cursor=(width-length)/2;
      chars.forEach((ch,i)=>{ctx.fillText(ch,cursor,baseline);cursor+=advances[i]+spacing;});
      const url=`url("${canvas.toDataURL('image/png')}")`;
      video.style.maskImage=url;video.style.webkitMaskImage=url;
      video.style.maskSize='100% 100%';video.style.webkitMaskSize='100% 100%';
      video.style.maskRepeat='no-repeat';video.style.webkitMaskRepeat='no-repeat';
      video.dataset.maskReady='1';return true;
    }
    function playMasked(video) {
      if(!drawVideoMask(video))return;
      video.muted=true;video.loop=true;video.playsInline=true;
      const play=video.play();
      if(play?.then)play.then(()=>{
        if(!disposed&&maskPlaybackAllowed&&!reduced()&&video.readyState>=2)video.style.opacity='1';
        else hideMaskVideo(video);
      }).catch(()=>hideMaskVideo(video));
    }
    maskVideos.forEach(video=>{
      hideMaskVideo(video);
      const ready=()=>{if(maskPlaybackAllowed)playMasked(video);};
      const error=()=>{hideMaskVideo(video);delete video.dataset.maskReady;};
      video.addEventListener('loadeddata',ready);video.addEventListener('error',error);
      c.onLeave(()=>{video.removeEventListener('loadeddata',ready);video.removeEventListener('error',error);hideMaskVideo(video);});
    });
    function playRevealedVideo(video) {
      if(disposed||reduced())return;
      video.muted=true;video.loop=true;video.playsInline=true;
      const promise=video.play();if(promise?.catch)promise.catch(()=>{});
    }
    const revealVideos=el.id==='s17'?all(el,'.media-zone video:not(.mask-video)'):[];
    revealVideos.forEach(video=>{video.pause();c.onLeave(()=>video.pause());});
    const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
    const stopVideoMotion=event=>{if(event.matches){maskPlaybackAllowed=false;maskVideos.forEach(hideMaskVideo);revealVideos.forEach(video=>video.pause());}};
    motionPreference.addEventListener('change',stopVideoMotion);c.onLeave(()=>motionPreference.removeEventListener('change',stopVideoMotion));
    function ambient(x) {
      if (ambientStarted || x.instant || reduced()) return;
      ambientStarted = true;
      if (layout === 'T5') all(el,'.marquee-track').forEach((track,i) => {
        // Tracks remain clipped to their own media strip. Opposing rows drift gently.
        const loop=own(gsap.fromTo(track, { xPercent:i%2 ? -50 : 0 }, { xPercent:i%2 ? 0 : -50, duration:28+i*5, ease:'none', repeat:-1 }));
        const slow=()=>loop.timeScale(.4),normal=()=>loop.timeScale(1);track.addEventListener('pointerenter',slow);track.addEventListener('pointerleave',normal);c.onLeave(()=>{track.removeEventListener('pointerenter',slow);track.removeEventListener('pointerleave',normal);});
      });
      if (layout === 'T8') all(el,'.mosaic-item img').forEach((img,i) => {
        own(gsap.fromTo(img,{scale:1},{scale:1.055,duration:17+i*3,ease:'sine.inOut',repeat:-1,yoyo:true}));
      });
      if (layout === 'T6') all(el,'.paper-card').forEach(card => {
        const move = event => {
          if (disposed || reduced()) return;
          const rect = card.getBoundingClientRect();
          own(gsap.to(card, { rotationY:((event.clientX-rect.left)/rect.width-.5)*5, rotationX:-((event.clientY-rect.top)/rect.height-.5)*4, duration:.35, overwrite:'auto' }));
        };
        const leave = () => { if(!disposed) own(gsap.to(card,{rotationX:0,rotationY:0,duration:.5,overwrite:'auto'})); };
        card.addEventListener('pointermove',move); card.addEventListener('pointerleave',leave);
        c.onLeave(() => {card.removeEventListener('pointermove',move);card.removeEventListener('pointerleave',leave);});
      });
      // Inline experiment clips are always silent and have a static first-frame fallback.
      all(el,'.media-zone video:not(.mask-video)').filter(()=>el.id!=='s17').forEach(video => {
        video.muted = true; video.loop = true; video.playsInline = true;
        const promise = video.play(); if(promise?.catch) promise.catch(()=>{});
        c.onLeave(()=>video.pause());
      });
    }
    return Array.from({length:total}, (_,step) => x => {
      const instant = x.instant || reduced(), duration = instant ? 0 : .72;
      const at = n => instant ? 0 : n;
      const tl = gsap.timeline(); own(tl);
      const progress = (step+1)/total;
      const items = all(el,'.layout-body .motion-item');
      ambient(x);
      if (step === 0) {
        safeFrom(tl,all(el,'.eyebrow,.headline,.subline'),{opacity:0,clipPath:'inset(0 0 100% 0)'},{opacity:1,clipPath:'inset(0 0 0% 0)',duration:duration*.8,stagger:instant?0:.05,ease:'power2.out'});
        if(instant) all(el,'.media-zone video').forEach(v=>v.pause());
      }
      if (layout === 'T1') {
        const blocks = all(el,'.t1-kinetic .motion-text');
        const target = blocks[Math.min(step,blocks.length-1)] || one(el,'.motion-text');
        if(step === 0) {
          const chars = blocks.flatMap(block=>segmentText(block));
          safeFrom(tl,chars,{yPercent:110,rotationX:-80,opacity:0,fontWeight:200,transformPerspective:700},{yPercent:0,rotationX:0,opacity:1,fontWeight:650,duration,stagger:instant?0:.02,ease:'expo.out'});
        }
        weightWave(tl,segmentText(target),duration,at(.35));
        safeTo(tl,segmentText(target),{color:'var(--chapter)',duration,stagger:instant?0:.012},at(.15));
      } else if (layout === 'T2') {
        const pages = all(el,'.document-page'), cameras = all(el,'.document-camera');
        const selected = Math.min(step,Math.max(0,pages.length-1));
        pages.forEach((page,i)=>safeTo(tl,page,{autoAlpha:i===selected?1:0,duration:duration*.6}));
        const camera = cameras[selected] || cameras[0];
        if(camera) {
          const focusY = [0,-5,-10][Math.min(step,2)];
          safeTo(tl,camera,{scale:1.08+step*.12,yPercent:focusY,xPercent:step%2?-2:0,transformOrigin:'50% 30%',duration:duration*1.3,ease:'power2.inOut'});
          safeFrom(tl,all(camera,'.document-highlight'),{scaleX:0,transformOrigin:'0 50%'},{scaleX:1,duration:duration*.8,ease:'power2.out'},at(.35));
        }
        const quotes = all(el,'.quote-card');
        quotes.forEach((quote,i)=>safeTo(tl,quote,{autoAlpha:i===Math.min(step,quotes.length-1)?1:0,duration:duration*.35}));
        const quote = quotes[Math.min(step,quotes.length-1)];
        if(quote) {
          if(el.id==='s14') type(tl,one(quote,'p')||quote,duration*1.25,at(.25));
          else safeFrom(tl,quote,{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',duration,ease:'power3.out'},at(.15));
        }
      } else if (layout === 'T3') {
        if(step===0) {safeFrom(tl,all(el,'.media-zone'),{clipPath:'polygon(0 0,0 0,0 100%,0 100%)'},{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)',duration:duration*1.35,ease:'power3.inOut'});safeFrom(tl,all(el,'.media-zone img'),{scale:1.3},{scale:1,duration:duration*1.4,ease:'expo.out'});}
        const lines = all(el,'.text-zone .motion-text');
        const end = Math.ceil(progress*lines.length);
        lines.forEach((line,i)=>{if(i>=Math.floor(step/total*lines.length)&&i<end) type(tl,line,duration,at(.12));});
      } else if (layout === 'T4') {
        if(step===0) {
          const num = one(el,'.count[data-to]') || one(el,'.count');
          rollingCount(tl,num,instant?0:1.45);
          safeFrom(tl,num,{fontWeight:150,opacity:.3},{fontWeight:900,opacity:1,duration:instant?0:1.45,ease:'power2.out'});
        }
        const labels = all(el,'.orbit-label');
        labels.forEach((label,i)=>{
          const active = i<=Math.floor(progress*labels.length);
          safeFrom(tl,label,{rotation:(i%2?1:-1)*5,scale:.83,opacity:.35},{rotation:0,scale:1,opacity:active?1:.45,duration,ease:'back.out(1.25)'},at(i*.08));
          if(step===0) safeTo(tl,label,{keyframes:[{x:(i%2?1:-1)*38,y:-22},{x:(i%2?1:-1)*22,y:16},{x:0,y:0}],duration:duration*1.5,ease:'sine.inOut'},at(i*.08));
        });
      } else if (layout === 'T5') {
        if(step===0) safeFrom(tl,all(el,'.marquee-track'),{opacity:0},{opacity:1,duration:duration*1.2,stagger:instant?0:.12});
        const text = all(el,'.text-zone .motion-text');
        safeFrom(tl,text,{fontWeight:220,clipPath:'inset(0 100% 0 0)'},{fontWeight:step===total-1?900:700,clipPath:'inset(0 0% 0 0)',duration,ease:'power3.out'},at(.2));
      } else if (layout === 'T6') {
        const cards = all(el,'.paper-card');
        if(step===0&&!instant)paperDistortion(tl,el,cards[0],duration);
        if(step===0) cards.forEach((card,i)=>safeFrom(tl,card,{rotationY:el.id==='s30'?85:0,rotation:(i-(cards.length-1)/2)*4,scale:.72,opacity:0},{rotationY:0,rotation:0,scale:.96,opacity:1,duration,ease:'back.out(1.1)'},at(i*.08)));
        const start = Math.floor(step/total*cards.length), end = Math.ceil(progress*cards.length);
        cards.forEach((card,i)=>safeTo(tl,card,{scale:i>=start&&i<end?1:.94,opacity:i>=start&&i<end?1:.68,zIndex:i>=start&&i<end?3:1,boxShadow:i>=start&&i<end?'0 12px 22px #26272418':'0 3px 7px #2627240c',duration,ease:'power2.inOut'},at(.25)));
      } else if (layout === 'T7') {
        const nodes = all(el,'.timeline-node'), track = one(el,'.timeline-track');
        const chosen = Math.min(nodes.length-1,Math.floor(progress*nodes.length)-1);
        const vertical = !!one(el,'.t7-timeline.vertical') || el.id==='s21';
        if(step===0) safeFrom(tl,nodes,{scale:.82,opacity:0},{scale:1,opacity:1,duration,stagger:instant?0:.1,ease:'back.out(1.6)'});
        if(track) {
          const parent = track.parentElement;
          const overflow = vertical?Math.max(0,track.scrollHeight-parent.clientHeight):Math.max(0,track.scrollWidth-parent.clientWidth);
          safeTo(tl,track,{[vertical?'y':'x']:-overflow*step/Math.max(1,total-1),duration:duration*1.2,ease:'power3.inOut'});
        }
        nodes.forEach((node,i)=>safeTo(tl,node,{opacity:i<=chosen?1:.45,fontWeight:i===chosen?850:450,duration}));
        all(el,'.travel-path').forEach(path=>draw(tl,path,progress,duration));
        travel(tl,one(el,'.travel-path'),one(el,'.travel-dot'),step/total,progress,duration);
      } else if (layout === 'T8') {
        const figures = all(el,'.mosaic-item');
        if(step===0) safeFrom(tl,figures,{opacity:0,scale:.84,clipPath:'polygon(0 0,0 0,0 100%,0 100%)'},{opacity:1,scale:1,clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)',duration,stagger:instant?0:.12,ease:'power3.out'});
        const active = Math.min(figures.length-1,Math.floor(progress*figures.length)-1);
        figures.forEach((figure,i)=>safeTo(tl,figure,{opacity:step===0||i===active?1:.6,scale:i===active?1:.96,duration,ease:'power2.inOut'}));
        // Shared element expansion stays inside the allocated media cell; captions stay separate.
        const selected = figures[active];
        if(selected && step===total-1) {
          const zone=selected.closest('.media-zone');
          if(zone) {
            const start={left:selected.offsetLeft,top:selected.offsetTop,width:selected.offsetWidth,height:selected.offsetHeight};
            const fullWidth=zone.clientWidth,fullHeight=zone.clientHeight;
            safeSet(tl,selected,{position:'absolute',margin:0,left:0,top:0,width:fullWidth,height:fullHeight,zIndex:8,transformOrigin:'0 0',x:start.left,y:start.top,scaleX:start.width/fullWidth,scaleY:start.height/fullHeight},at(.1));
            safeTo(tl,selected,{x:0,y:0,scaleX:1,scaleY:1,clipPath:'inset(0% round 4px)',duration:duration*1.2,ease:'expo.inOut'},at(.15));
            figures.filter(f=>f!==selected).forEach(f=>safeTo(tl,f,{opacity:0,duration:duration*.5},at(.15)));
          }
        }
      } else if (layout === 'T9') {
        const quote = one(el,'.t9-quote blockquote') || one(el,'.quote-word') || one(el,'.text-zone');
        const spot=one(el,'.spotlight-disc');
        safeTo(tl,spot,{xPercent:-15+step*15,yPercent:step%2?10:-10,opacity:.45,duration:duration*1.8,ease:'sine.inOut'});
        if(quote) {
          safeFrom(tl,quote,{opacity:step?1:0,fontWeight:200,clipPath:step?'inset(0%)':'circle(0% at 50% 50%)'},{opacity:1,fontWeight:200,clipPath:'circle(150% at 50% 50%)',duration:duration*1.4,ease:'power2.inOut'});
          safeTo(tl,quote,{'--spot-x':`${20+step*30}%`,'--spot-y':`${35+step*15}%`,duration:duration*1.7,ease:'sine.inOut'});
          const words=segmentText(quote,true); const start=Math.floor(step/total*words.length),end=Math.ceil(progress*words.length);
          safeTo(tl,words.slice(start,end),{color:'var(--chapter)',fontWeight:650,duration,stagger:instant?0:.045},at(.15));
        }
      } else if (layout === 'T10') {
        const lines = all(el,'.chart-line');
        lines.forEach((path,i)=>draw(tl,path,Math.min(1,progress*1.8),instant?0:1.5,at(i*.15)));
        if(step===0) all(el,'.count').forEach(n=>count(tl,n,instant?0:1.2));
        const panel=all(el,'.chart-panel')[step%Math.max(1,all(el,'.chart-panel').length)];
        if(panel) safeFrom(tl,panel,{backgroundColor:'#d6a84a26'},{backgroundColor:'#fffdf800',duration:duration*1.7},at(.2));
      } else if (layout === 'T11') {
        const before=one(el,'.morph-before'),after=one(el,'.morph-after');
        if(step===0) {
          safeFrom(tl,before,{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)',duration});
          safeSet(tl,after,{opacity:.3});
        } else {
          safeTo(tl,before,{opacity:.55,fontWeight:300,duration});
          safeTo(tl,after,{opacity:1,color:'var(--chapter)',fontWeight:850,duration});
          if(after) {
            const target=one(after,'.motion-text') || after;
            const original=target.textContent, value={n:0};
            // Scramble with typographic dots only; no invented wording enters the slide.
            tl.to(value,{n:original.length,duration:duration*.9,ease:'none',onUpdate:()=>{const n=Math.floor(value.n);target.textContent=original.slice(0,n)+original.slice(n).replace(/\S/g,'·');},onComplete:()=>{target.textContent=original;}},at(.12));
          }
        }
        all(el,'.morph-arrow path,.morph-arrow').filter(p=>typeof p.getTotalLength==='function').forEach(path=>draw(tl,path,progress,duration));
        const media=all(el,'.morph-media img');media.forEach((img,i)=>safeTo(tl,img,{opacity:step===0?(i===0?1:.4):(i===1?1:.55),duration}));
      } else if (layout === 'T12') {
        const nodes=all(el,'.network-node'),lines=all(el,'.network-line');
        if(step===0) safeFrom(tl,nodes,{scale:.65,opacity:0},{scale:1,opacity:1,duration,stagger:instant?0:.12,ease:'elastic.out(1,.65)'});
        lines.forEach((line,i)=>draw(tl,line,Math.min(1,progress*(1.1+i*.12)),duration*1.3,at(i*.08)));
        const dot=one(el,'.network-dot'),path=lines[step%Math.max(1,lines.length)];
        travel(tl,path,dot,step%2?1:0,step%2?0:1,duration*1.5,at(.2));
        const chosen=nodes[Math.min(nodes.length-1,step)];
        safeTo(tl,chosen,{fontWeight:850,borderColor:'var(--chapter)',duration},at(.15));
      } else if (layout === 'T13') {
        const paragraphs=all(el,'.reading-copy p');
        const words=(paragraphs.length?paragraphs:all(el,'.reading-copy')).flatMap(p=>segmentText(p,true));
        if(step===0) safeSet(tl,words,{fontWeight:400,backgroundImage:`linear-gradient(transparent 35%,${el.id==='s27'?'#e2725b55':'#d6a84a65'} 35%,${el.id==='s27'?'#e2725b55':'#d6a84a65'} 92%,transparent 92%)`,backgroundSize:'0% 100%'});
        const start=Math.floor(step/total*words.length),end=Math.ceil(progress*words.length);
        safeTo(tl,words.slice(start,end),{backgroundSize:'100% 100%',fontWeight:900,duration:instant?0:.35,stagger:instant?0:.08,ease:'power1.out'});
      } else if (layout === 'T14') {
        const rows=all(el,'.matrix-row');
        if(step===0) {safeSet(tl,all(el,'.evidence-chip'),{opacity:.15});all(el,'.row-check path').forEach(p=>{const len=p.getTotalLength();safeSet(tl,p,{strokeDasharray:len,strokeDashoffset:len});});}
        const row=rows[Math.min(step,rows.length-1)];
        if(row) {
          safeFrom(tl,all(row,'.evidence-chip'),{opacity:0,scale:.9},{opacity:1,scale:1,duration,ease:'back.out(1.2)'});
          all(row,'.row-check path').forEach(p=>safeTo(tl,p,{strokeDashoffset:0,duration:duration*.7},at(.35)));
          safeFrom(tl,row,{backgroundColor:'#d6a84a30'},{backgroundColor:'#fffdf800',duration:duration*1.5});
        }
        if(step===total-1) {
          // Claude QA: 마지막 단계에서는 다섯 행의 근거·체크가 모두 확실히 보이게
          safeTo(tl,all(el,'.evidence-chip'),{opacity:1,duration:duration*.5},0);
          all(el,'.row-check path').forEach(p=>safeTo(tl,p,{strokeDashoffset:0,duration:duration*.6},0));
          safeFrom(tl,rows,{boxShadow:'inset 0 0 0 1px #d6a84a66'},{boxShadow:'inset 0 0 0 1px #dedfd900',duration:duration*1.4},at(.2));
          if(!instant) {
            const zone=one(el,'.matrix-table');
            if(zone) for(let i=0;i<36;i++) {
              const piece=document.createElement('i');piece.className='paper-confetti';piece.setAttribute('aria-hidden','true');
              Object.assign(piece.style,{position:'absolute',left:(3+(i*17)%94)+'%',top:'45%',width:'6px',height:'12px',backgroundColor:['#1f5c5a','#e2725b','#d6a84a','#6f7f62'][i%4],pointerEvents:'none',zIndex:'8'});
              zone.append(piece);c.onLeave(()=>piece.remove());
              safeFrom(tl,piece,{opacity:0,y:0,rotation:i*30},{keyframes:[{opacity:.75,y:-90-i%5*19},{opacity:0,y:150+i%5*21,rotation:i*30+145}],duration:1.7,ease:'power1.out'},at(.35+i*.018));
            }
          }
        }
      } else if (layout === 'T15') {
        const words=all(el,'.mask-word');
        if(step===0&&!instant)paperDistortion(tl,el,words[0],duration);
        if(step===0) safeFrom(tl,words,{clipPath:'inset(0 100% 0 0)',fontWeight:250,opacity:0},{clipPath:'inset(0 0% 0 0)',fontWeight:900,opacity:1,duration:duration*1.4,stagger:instant?0:.15,ease:'power3.out'});
        safeTo(tl,words,{backgroundPosition:`${25+step*25}% 50%`,letterSpacing:el.id==='s03'?(step===total-1?'-24px':'-32px'):(step===total-1?'0em':'-.025em'),duration:duration*1.4,ease:'power2.inOut'},at(.1));
        if(step>0) safeFrom(tl,all(el,'.media-zone'),{opacity:.3,clipPath:'inset(0 0 100% 0)'},{opacity:1,clipPath:'inset(0 0 0% 0)',duration,ease:'power2.out'},at(.15));
      } else if (layout === 'T16') {
        const lines=all(el,'.stack-line');
        const end=Math.ceil(progress*lines.length);
        if(step===0) safeSet(tl,lines,{opacity:.25});
        if(step===total-1&&lines.length)weightWave(tl,segmentText(lines[lines.length-1]),duration,at(.4));
        lines.forEach((line,i)=>{
          if(i>=Math.floor(step/total*lines.length)&&i<end) safeFrom(tl,line,{opacity:0,clipPath:i%2?'inset(0 0 0 100%)':'inset(0 100% 0 0)',fontWeight:180},{opacity:1,clipPath:'inset(0 0 0 0)',fontWeight:i%2?450:900,duration,ease:'power3.out'},at(i*.08));
        });
      } else if (layout === 'T17') {
        const bubbles=all(el,'.chat-bubble'),dots=all(el,'.typing-dot');
        if(step===0) safeSet(tl,bubbles,{autoAlpha:0});
        const end=Math.ceil(progress*bubbles.length),start=Math.floor(step/total*bubbles.length);
        safeFrom(tl,dots,{opacity:.2,scale:.65},{opacity:1,scale:1,duration:duration*.2,stagger:instant?0:.07,yoyo:!instant,repeat:instant?0:1});
        bubbles.slice(start,end).forEach((bubble,i)=>safeFrom(tl,bubble,{autoAlpha:0,scale:.88,transformOrigin:(start+i)%2?'100% 100%':'0% 100%'},{autoAlpha:1,scale:1,duration,ease:'back.out(1.25)'},at(.22+i*.12)));
        if(step===total-1) safeTo(tl,dots,{opacity:0,duration:duration*.3},at(.5));
      } else if (layout === 'T18') {
        const cards=all(el,'.sort-item');
        if(step===0&&!instant)paperDistortion(tl,el,cards[0],duration);
        if(step===0) cards.forEach((card,i)=>safeFrom(tl,card,{rotation:(i%2?1:-1)*3,scale:.9,opacity:.3},{rotation:0,scale:1,opacity:1,duration,ease:'power3.out'},at(i*.08)));
        cards.forEach((card,i)=>safeTo(tl,card,{opacity:i%total===step||step===total-1?1:.55,fontWeight:i%total===step?800:450,borderColor:i%total===step?'var(--chapter)':'#dedfd9',duration},at(.1)));
      } else if (layout === 'T19') {
        const lens=one(el,'.loupe-lens'),source=one(el,'.loupe-source');
        if(step===0) safeFrom(tl,source,{opacity:0},{opacity:1,duration});
        if(lens) {
          const zone=lens.closest('.media-zone') || lens.parentElement;
          const width=zone.clientWidth || 900,height=zone.clientHeight || 650;
          const lensSize=Math.max(lens.offsetWidth || 220,lens.offsetHeight || 220);
          const left=Math.max(0,Math.min(width-lensSize,width*(.15+.22*step)));
          const top=Math.max(0,Math.min(height-lensSize,height*(.12+.18*step)));
          safeFrom(tl,lens,{opacity:step?1:0},{opacity:1,left,top,backgroundPosition:`${25+step*25}% ${25+step*20}%`,duration:duration*1.4,ease:'power2.inOut'});
        }
        const note=all(el,'.text-zone .motion-text')[Math.min(step,all(el,'.text-zone .motion-text').length-1)];
        if(note) type(tl,note,duration,at(.2));
      } else if(step===0) safeFrom(tl,items,{opacity:0},{opacity:1,duration});
      // Content films never start behind the entrance mask. Jump/print/reduce remain still.
      if(revealVideos.length&&!instant)tl.call(()=>{if(!disposed)revealVideos.forEach(playRevealedVideo);},null,tl.duration());
      if(maskVideos.length) {
        const generation=++maskGeneration;maskPlaybackAllowed=false;maskVideos.forEach(hideMaskVideo);
        if(!instant)tl.call(()=>{
          if(disposed||reduced()||generation!==maskGeneration)return;maskPlaybackAllowed=true;maskVideos.forEach(playMasked);
          document.fonts.ready.then(()=>{if(!disposed&&maskPlaybackAllowed)maskVideos.forEach(playMasked);});
        },null,tl.duration());
      }
      if(instant) tl.progress(1);
      return tl;
    });
  }
  sceneNames.forEach(name => { SCENES[name] = factory; });
})();
