import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import WebSocket from 'ws';
const origin=process.env.TEST_ORIGIN||'http://127.0.0.1:8787';
const vars=Object.fromEntries((await readFile('.dev.vars','utf8')).split('\n').filter(x=>/^[A-Z_]+=/.test(x)).map(x=>{const i=x.indexOf('=');return [x.slice(0,i),JSON.parse(x.slice(i+1))];}));
async function req(path,data,cookie='',extra={}){return fetch(origin+path,{method:data===undefined?'GET':'POST',headers:{Origin:origin,...(data===undefined?{}:{'Content-Type':'application/json'}),Cookie:cookie,...extra},body:data===undefined?undefined:JSON.stringify(data),redirect:'manual'});}
const cookies=r=>r.headers.get('set-cookie')?.split(';')[0]||'';
let count=0;const check=(condition,name)=>{assert.ok(condition,name);console.log('PASS',name);count++;};
for(const path of ['/deck/index.html','/deck/js/deck.js','/deck/assets/video/opening_bg.mp4','/deck/css/fonts.css','/bridge.js','/deck/'])check((await req(path)).status===403,'anonymous 403 '+path);
check((await req('/deck/index.html',undefined,'edupower_host=forged')).status===403,'forged cookie rejected');
check((await req('/view?k=bad')).status===403,'invalid view token');
check((await req('/api/rooms',{})).status===401,'anonymous room creation rejected');
check((await req('/api/login',{password:'wrong'})).status===401,'invalid password');
check((await req('/api/login',{password:vars.HOST_PASSWORD},'',{Origin:'https://evil.invalid'})).status===403,'cross-origin mutation rejected');
const login=await req('/api/login',{password:vars.HOST_PASSWORD});const host=cookies(login);
check(login.ok&&/HttpOnly/.test(login.headers.get('set-cookie')),'host HttpOnly login');
const r=await req('/api/rooms',{},host),room=await r.json();check(r.status===201&&room.code.length===6,'room creation');
const a=cookies(await req('/api/join',{code:room.code}));const b=cookies(await req('/api/join',{code:room.code}));
check(a&&b&&a!==b,'independent audience sessions');
for(const c of [host,a,b]){const response=await req('/deck/index.html',undefined,c);check(response.ok&&(await response.text()).includes('/bridge.js'),'authenticated deck and injected bridge');}
const view=await req('/view?k='+encodeURIComponent(vars.VIEW_TOKEN));const vc=cookies(view);check(view.status===303&&view.headers.get('location')==='/view','token removed by redirect');
check((await req('/deck/index.html',undefined,vc)).ok,'view cookie authorizes assets');
check((await req('/view?k=wrong',undefined,vc)).status===403,'wrong token rejected even with existing cookie');
check((await req('/api/links',undefined,a)).status===401,'audience cannot read view secret');
const other=await (await req('/api/rooms',{},host)).json();check((await req('/api/rooms/'+other.code,undefined,a)).status===403,'audience session bound to room');
const sockets=[];
async function socket(role,cookie){const s=new WebSocket(origin.replace('http','ws')+`/api/rooms/${room.code}/ws?role=${role}`,{headers:{Origin:origin,Cookie:cookie}});s.history=[];s.on('message',x=>{if(x.toString()!=='pong')s.history.push(JSON.parse(x));});sockets.push(s);await new Promise((resolve,reject)=>{s.once('open',resolve);s.once('error',reject);});return s;}
async function wait(fn,label){const deadline=Date.now()+8000;while(Date.now()<deadline){if(fn())return;await new Promise(r=>setTimeout(r,40));}throw Error('Timeout '+label);}
try{
 const h=await socket('host',host),s1=await socket('audience',a),s2=await socket('audience',b);
 await wait(()=>[h,s1,s2].every(s=>s.history.length),'initial state');
 h.send(JSON.stringify({type:'move',index:3,step:2}));await wait(()=>[s1,s2].every(s=>s.history.at(-1)?.index===3&&s.history.at(-1)?.step===2),'fanout');check(true,'one host -> two audiences index and step');
 s1.send(JSON.stringify({type:'move',index:9,step:5}));await new Promise(r=>setTimeout(r,150));check((await (await req('/api/rooms/'+room.code,undefined,a)).json()).index===3,'audience cannot mutate state');
 s2.terminate();h.send(JSON.stringify({type:'move',index:5,step:1}));await wait(()=>s1.history.at(-1)?.index===5,'move offline');const reconnect=await socket('audience',b);await wait(()=>reconnect.history.at(-1)?.index===5&&reconnect.history.at(-1)?.step===1,'reconnect');check(true,'reconnection receives latest durable snapshot');
 h.send(JSON.stringify({type:'move',index:-1,step:0}));await new Promise(r=>setTimeout(r,100));check((await (await req('/api/rooms/'+room.code,undefined,a)).json()).index===5,'invalid movement ignored');
 console.log(`${count} integration checks passed`);
}finally{for(const s of sockets)s.close();}
