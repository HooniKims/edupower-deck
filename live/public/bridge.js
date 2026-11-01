/* Injected by the Worker; the source deck and its closed-over handlers stay intact. */
(() => {
  if (parent === window) return;
  let locked = true, last = '', pending = null, jump = '';
  const send = (data) => parent.postMessage({source:'edupower-deck', ...data},location.origin);
  const ready = () => window.Deck && window.Deck.state().index >= 0;
  function report(force=false, remote=false) {
    if (!ready()) return;
    const state = window.Deck.state(), key = `${state.index}:${state.step}`;
    if (force || key !== last) {
      last = key;
      send({type:'state', remote, ...state, notes:document.querySelectorAll('.slide')[state.index]?.querySelector('.notes')?.textContent || ''});
    }
  }
  window.addEventListener('message', e => {
    if(e.origin!==location.origin || e.source!==parent || e.data?.source!=='edupower-app')return;
    const m=e.data;
    if(m.type==='lock'){locked=!!m.value;document.body.style.pointerEvents=locked?'none':'';return;}
    if(!ready()){pending=m;return;}
    if(m.type==='go' && Number.isInteger(m.index) && Number.isInteger(m.step)) {
      const s=window.Deck.state();
      if(s.index!==m.index||s.step!==m.step)window.Deck.go(m.index,m.step,{instant:!!m.instant});
      report(true,!!m.remote);
    }
    if(m.type==='navigate'&&!locked){window.Deck[m.direction>0?'next':'prev']();report();}
  });
  // Capture before engine handlers, preventing local input while following/previewing.
  window.addEventListener('keydown', e => {
    if(locked){e.preventDefault();e.stopImmediatePropagation();return;}
    if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,textarea,select'))return;
    if(/^[0-9]$/.test(e.key)){jump+=e.key;e.preventDefault();e.stopImmediatePropagation();}
    else if(e.key==='Enter'&&jump){window.Deck.go(Number(jump)-1,0);jump='';e.preventDefault();e.stopImmediatePropagation();report();}
    else if(e.key==='Escape')jump='';
  },true);
  window.addEventListener('click',e=>{if(locked){e.preventDefault();e.stopImmediatePropagation();}},true);
  // Engine keyboard/click handlers close over next/go; wrapping Deck.go alone misses them.
  setInterval(()=>{if(ready()&&pending){const m=pending;pending=null;window.dispatchEvent(new MessageEvent('message',{origin:location.origin,source:parent,data:m}));}report();},60);
})();
