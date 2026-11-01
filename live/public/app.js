(() => {
  const $=s=>document.querySelector(s), app=$('#app');
  const mode=location.pathname==='/host'?'host':location.pathname==='/view'?'view':'audience';
  let code='',socket=null,retry=0,retryTimer,heartbeat,lastPong=0,following=true,room=null,current=null,loaded=false,previewLoaded=false,stopped=false,jump='';
  const msg=t=>{$('#message').textContent=t;};
  const connection=t=>{$('#connection').textContent=t;};
  async function api(path,data){const r=await fetch(path,{method:data===undefined?'GET':'POST',headers:data===undefined?{}:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});const j=await r.json();if(!r.ok){const e=Error(j.error||'요청에 실패했습니다.');e.status=r.status;throw e;}return j;}
  const post=(frame,data)=>frame?.contentWindow.postMessage({source:'edupower-app',...data},location.origin);
  function lock(){post($('#deck'),{type:'lock',value:mode==='audience'&&following||mode==='host'&&socket?.readyState!==1});post($('#preview'),{type:'lock',value:true});}
  function apply(){if(loaded&&room&&(mode==='host'||following))post($('#deck'),{type:'go',index:room.index,step:room.step,remote:true});lock();}
  function controls(){document.querySelectorAll('[data-nav],#jump button,#slide-number').forEach(e=>e.disabled=(mode==='host'&&socket?.readyState!==1)||(mode==='audience'&&following));}
  function screen(){
    loaded=false;previewLoaded=false;
    app.innerHTML=`<section class="workspace ${mode}"><div class="deck-area"><iframe id="deck" title="발표 자료" src="/deck/index.html" allow="autoplay; fullscreen"></iframe><nav><button data-nav="-1">← 이전</button><span id="position">덱을 불러오는 중</span><button data-nav="1">다음 →</button><form id="jump"><label>장 <input id="slide-number" type="number" min="1" value="1" aria-label="이동할 장"></label><button>이동</button></form>${mode==='audience'?'<button id="follow" aria-pressed="true">따라가는 중 · 혼자 보기로 전환</button>':''}<button id="fullscreen">전체 화면</button></nav></div>${mode==='host'?'<aside class="presenter"><div class="timer"><strong id="timer">00:00</strong><button id="reset-timer">타이머 다시 시작</button><button id="logout">로그아웃</button></div><h2>발표 노트</h2><pre id="notes"></pre><h2>다음 장 <span id="next-title"></span></h2><iframe id="preview" title="다음 장 미리보기" src="/deck/index.html"></iframe><section class="share"><h2>청중 입장</h2><strong id="room-code"></strong><label>입장 URL<input id="join-url" readonly></label><button data-copy="join-url">입장 URL 복사</button><canvas id="join-qr" aria-label="청중 입장 QR"></canvas><h2>상시 열람</h2><label>열람 링크<input id="view-url" readonly></label><button data-copy="view-url">열람 링크 복사</button><canvas id="view-qr" aria-label="상시 열람 QR"></canvas></section></aside>':''}</section>`;
    $('#deck').addEventListener('load',()=>{loaded=true;apply();});
    $('#preview')?.addEventListener('load',()=>{previewLoaded=true;updatePreview();lock();});
    document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>navigate(Number(b.dataset.nav)));
    $('#jump').onsubmit=e=>{e.preventDefault();if(canMove())post($('#deck'),{type:'go',index:Number($('#slide-number').value)-1,step:0});};
    $('#follow')?.addEventListener('click',()=>{following=!following;$('#follow').textContent=following?'따라가는 중 · 혼자 보기로 전환':'혼자 보는 중 · 발표자 따라가기';$('#follow').setAttribute('aria-pressed',String(following));apply();controls();});
    $('#fullscreen').onclick=()=>$('#deck').requestFullscreen().catch(()=>msg('전체 화면을 열지 못했습니다.'));
    if(mode==='host'){
      $('#room-code').textContent=code;$('#join-url').value=location.origin+'/?code='+code;
      qr('join-qr',$('#join-url').value);
      api('/api/links').then(x=>{$('#view-url').value=new URL(x.view,location.origin).href;qr('view-qr',$('#view-url').value);}).catch(e=>msg(e.message));
      document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText($('#'+b.dataset.copy).value);msg('링크를 복사했습니다.');}catch{$('#'+b.dataset.copy).select();msg('링크를 선택했습니다. 직접 복사해 주세요.');}});
      $('#reset-timer').onclick=()=>{sessionStorage.setItem('timer:'+code,String(Date.now()));};
      $('#logout').onclick=async()=>{await api('/api/logout',{});stopped=true;socket?.close();sessionStorage.removeItem('host-room');location.replace('/host');};
    }
    controls();
  }
  function qr(id,text){window.LocalQR.toCanvas($('#'+id),text,{width:184,margin:2,errorCorrectionLevel:'M'},e=>{if(e)msg('QR 생성에 실패했습니다. 링크를 이용해 주세요.');});}
  const canMove=()=>mode==='view'||mode==='audience'&&!following||mode==='host'&&socket?.readyState===1;
  function navigate(direction){if(canMove())post($('#deck'),{type:'navigate',direction});}
  function updatePreview(){if(previewLoaded&&current)post($('#preview'),{type:'go',index:Math.min(current.index+1,current.total-1),step:0,instant:true});if($('#next-title')&&current)$('#next-title').textContent=current.index+1<current.total?`${current.index+2}장`:'마지막 장';}
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||e.source!==$('#deck')?.contentWindow||e.data?.source!=='edupower-deck'||e.data.type!=='state')return;
    const d=e.data;current=d;$('#position').textContent=`${d.index+1} / ${d.total}장 · ${d.step+1} / ${d.steps}단계`;$('#slide-number').max=d.total;
    if($('#notes'))$('#notes').textContent=d.notes;
    updatePreview();
    if(mode==='host'&&!d.remote&&room&&socket?.readyState===1&&(d.index!==room.index||d.step!==room.step))socket.send(JSON.stringify({type:'move',index:d.index,step:d.step}));
  });
  function connect(){
    if(stopped)return;clearTimeout(retryTimer);socket?.close();const u=new URL(`/api/rooms/${code}/ws?role=${mode}`,location.origin);u.protocol=location.protocol==='https:'?'wss:':'ws:';
    const ws=socket=new WebSocket(u);connection('연결 중');controls();lock();
    ws.onopen=()=>{if(ws!==socket)return;retry=0;lastPong=Date.now();connection('연결됨');controls();lock();clearInterval(heartbeat);heartbeat=setInterval(()=>{if(Date.now()-lastPong>45000)ws.close();else if(ws.readyState===1)ws.send('ping');},15000);};
    ws.onmessage=e=>{if(ws!==socket)return;if(e.data==='pong'){lastPong=Date.now();return;}let d;try{d=JSON.parse(e.data);}catch{return;}if(d.type==='state'){room=d;apply();}};
    ws.onclose=async()=>{if(ws!==socket||stopped)return;clearInterval(heartbeat);connection('다시 연결 중');controls();lock();try{await api(`/api/rooms/${code}?role=${mode}`);}catch(e){if([401,403,404,410].includes(e.status)){stopped=true;connection('다시 입장 필요');msg(e.message+' 페이지를 새로고침해 주세요.');return;}}retryTimer=setTimeout(connect,Math.min(1000*2**retry++,10000));};
    ws.onerror=()=>connection('연결을 확인하고 있습니다');
  }
  function joinScreen(){connection('입장 대기');app.innerHTML='<section class="entry"><p>함께 보는 발표</p><h1>교육력 제고 성과발표회</h1><form id="join"><label>입장 코드<input id="code" required maxlength="6" autocomplete="off" autocapitalize="characters" pattern="[A-HJ-NP-Z2-9]{6}" placeholder="6자리 코드"></label><button>발표에 입장</button></form><a href="/host">발표자 로그인</a></section>';$('#code').value=(new URLSearchParams(location.search).get('code')||'').toUpperCase();$('#code').oninput=()=>{$('#code').value=$('#code').value.toUpperCase();};$('#join').onsubmit=async e=>{e.preventDefault();try{const r=await api('/api/join',{code:$('#code').value.trim()});code=r.code;screen();connect();msg('');}catch(err){msg(err.message);}};}
  async function hostScreen(){
    const s=await api('/api/session');
    if(!s.host){connection('발표자 로그인');app.innerHTML='<section class="entry"><h1>발표자 로그인</h1><form id="login"><label>비밀번호<input id="password" type="password" autocomplete="current-password" required></label><button>로그인</button></form></section>';$('#login').onsubmit=async e=>{e.preventDefault();try{await api('/api/login',{password:$('#password').value});msg('');await hostScreen();}catch(err){msg(err.message);}};return;}
    const saved=sessionStorage.getItem('host-room');
    if(saved){try{await api(`/api/rooms/${saved}?role=host`);code=saved;screen();connect();return;}catch{sessionStorage.removeItem('host-room');}}
    connection('발표 준비');app.innerHTML='<section class="entry"><h1>발표를 시작할까요?</h1><p>방을 만들면 청중 입장 코드와 공유 링크가 표시됩니다.</p><button id="create">발표 방 만들기</button></section>';$('#create').onclick=async()=>{try{const r=await api('/api/rooms',{});code=r.code;sessionStorage.setItem('host-room',code);screen();connect();}catch(e){msg(e.message);}};
  }
  document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,button')||e.metaKey||e.ctrlKey||e.altKey||!$('#deck'))return;if(/^[0-9]$/.test(e.key)){jump+=e.key;}else if(e.key==='Enter'&&jump){if(canMove())post($('#deck'),{type:'go',index:Number(jump)-1,step:0});jump='';}else if(['ArrowRight','ArrowLeft',' '].includes(e.key)){e.preventDefault();navigate(e.key==='ArrowLeft'?-1:1);}else if(e.key==='Escape')jump='';});
  window.addEventListener('offline',()=>socket?.close());window.addEventListener('online',()=>{if(code&&!stopped)connect();});window.addEventListener('pagehide',()=>{stopped=true;socket?.close();clearInterval(heartbeat);clearTimeout(retryTimer);});
  setInterval(()=>{if(!$('#timer')||!room)return;const start=Number(sessionStorage.getItem('timer:'+code))||room.started;const s=Math.max(0,Math.floor((Date.now()-start)/1000));$('#timer').textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;},1000);
  (async()=>{if(mode==='host')await hostScreen();else if(mode==='view'){screen();connection('상시 열람');}else{const s=await api('/api/session');const requested=new URLSearchParams(location.search).get('code');if(s.audience&&(!requested||requested===s.audience.room)){code=s.audience.room;screen();connect();}else joinScreen();}})().catch(e=>msg(e.message));
})();
