import {DurableObject} from 'cloudflare:workers';
import {cookie,issue,matches,setCookie,verify,type Session} from './auth';
export interface Env {ASSETS:Fetcher; ROOMS:DurableObjectNamespace<DeckRoom>; HOST_PASSWORD?:string; VIEW_TOKEN?:string}
const LIFE=12*60*60*1000, CODE=/^[A-HJ-NP-Z2-9]{6}$/;
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'SAMEORIGIN'};
const json=(x:unknown,status=200,extra:Record<string,string>={})=>Response.json(x,{status,headers:{...headers,...extra}});
const fail=(error:string,status=400)=>json({error},status);
async function body(req:Request):Promise<Record<string,unknown>> {
  if(!req.headers.get('content-type')?.includes('application/json'))throw Error('JSON');
  const reader=req.body?.getReader();if(!reader)throw Error('JSON');
  let text='',n=0;const decoder=new TextDecoder();
  while(true){const {value,done}=await reader.read();if(done)break;n+=value.length;if(n>4096){await reader.cancel();throw Error('JSON');}text+=decoder.decode(value,{stream:true});}
  const parsed=JSON.parse(text+decoder.decode());if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('JSON');return parsed;
}
async function session(req:Request,env:Env,role:Session['role']) {return verify(cookie(req,role),role==='view'?env.VIEW_TOKEN:env.HOST_PASSWORD,role);}
function room(env:Env,code:string){return env.ROOMS.getByName(code);}
export default {
  async fetch(req:Request,env:Env):Promise<Response> {
    const url=new URL(req.url),path=url.pathname;
    try {
      const host=await session(req,env,'host');
      if(path.startsWith('/api/')) {
        if((req.method!=='GET'||req.headers.has('Upgrade'))&&req.headers.get('Origin')!==url.origin)return fail('같은 사이트에서 요청해 주세요.',403);
        if(path==='/api/login'&&req.method==='POST') {
          if(!env.HOST_PASSWORD||env.HOST_PASSWORD.length<8)return fail('HOST_PASSWORD 설정이 필요합니다.',503);
          const {password}=await body(req);
          if(typeof password!=='string'||password.length>256||!await matches(password,env.HOST_PASSWORD))return fail('비밀번호를 확인해 주세요.',401);
          return json({ok:true},200,{'Set-Cookie':setCookie(req,'host',await issue(env.HOST_PASSWORD,'host',Date.now()+LIFE))});
        }
        if(path==='/api/logout'&&req.method==='POST')return json({ok:true},200,{'Set-Cookie':setCookie(req,'host','',0)});
        if(path==='/api/session'&&req.method==='GET')return json({host:!!host,audience:await session(req,env,'audience')});
        if(path==='/api/links'&&req.method==='GET') {
          if(!host)return fail('발표자 로그인이 필요합니다.',401);
          if(!env.VIEW_TOKEN||env.VIEW_TOKEN.length<32)return fail('VIEW_TOKEN 설정이 필요합니다.',503);
          return json({view:'/view'});
        }
        if(path==='/api/rooms'&&req.method==='POST') {
          if(!host)return fail('발표자 로그인이 필요합니다.',401);
          for(let i=0;i<5;i++) {
            const code=[...crypto.getRandomValues(new Uint8Array(6))].map(n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
            const r=await room(env,code).fetch(new Request(url.origin+'/create',{method:'POST',body:code}));
            if(r.status!==409)return r;
          }return fail('방 생성에 실패했습니다.',503);
        }
        if(path==='/api/join'&&req.method==='POST') {
          const {code}=await body(req);if(typeof code!=='string'||!CODE.test(code))return fail('입장 코드 6자리를 확인해 주세요.');
          if(!env.HOST_PASSWORD)return fail('서버 설정이 필요합니다.',503);
          const r=await room(env,code).fetch(url.origin+'/state');if(!r.ok)return r;
          const state=await r.json() as RoomState;
          return json({code},200,{'Set-Cookie':setCookie(req,'audience',await issue(env.HOST_PASSWORD,'audience',state.expires,code),Math.floor((state.expires-Date.now())/1000))});
        }
        const m=path.match(/^\/api\/rooms\/([A-HJ-NP-Z2-9]{6})(\/ws)?$/);
        if(m&&req.method==='GET') {
          const role=url.searchParams.get('role')==='host'?'host':'audience';
          const auth=role==='host'?host:await session(req,env,'audience');
          if(!auth||(role==='audience'&&auth.room!==m[1]))return fail('이 방에 다시 입장해 주세요.',403);
          const h=new Headers();h.set('X-Role',role);h.set('X-Expires',String(auth.exp));
          if(m[2])h.set('Upgrade',req.headers.get('Upgrade')||'');
          return room(env,m[1]).fetch(new Request(url.origin+(m[2]?'/ws':'/state'),{headers:h}));
        }
        return fail('없는 요청입니다.',404);
      }
      if(!['GET','HEAD'].includes(req.method))return fail('허용되지 않는 메서드입니다.',405);
      if(path==='/view'&&url.searchParams.has('k')) {
        const token=url.searchParams.get('k')||'';
        if(!env.VIEW_TOKEN||env.VIEW_TOKEN.length<32||token.length>512||!await matches(token,env.VIEW_TOKEN))return fail('열람 링크가 올바르지 않습니다.',403);
        return new Response(null,{status:303,headers:{...headers,Location:'/view','Set-Cookie':setCookie(req,'view',await issue(env.VIEW_TOKEN,'view',Date.now()+LIFE))}});
      }
      const authorized=!!host||!!await session(req,env,'audience')||!!await session(req,env,'view');
      // 상시 열람: /view 주소만으로 누구나 열람(사용자 요청). 열람 세션 쿠키를 발급해 덱 자산 접근을 허용한다.
      if(path==='/view'&&!authorized&&env.VIEW_TOKEN)return new Response(null,{status:303,headers:{...headers,Location:'/view','Set-Cookie':setCookie(req,'view',await issue(env.VIEW_TOKEN,'view',Date.now()+LIFE))}});
      // Exact shell allowlist. All other files, including fonts/media/HTML, fail closed.
      const publicFiles=new Set(['/app.js','/app.css','/vendor/qrcode.js']);
      const page=['/','/host','/view'].includes(path);
      if(!page&&!publicFiles.has(path)&&!authorized)return fail('먼저 입장해 주세요.',403);
      const assetPath=page?'/index.html':path==='/deck/'?'/deck/index.html':path;
      const assetURL=new URL(assetPath,url.origin);
      const asset=await env.ASSETS.fetch(new Request(assetURL,req));
      let response=new Response(asset.body,asset);
      if(assetPath.startsWith('/deck/')&&asset.headers.get('Content-Type')?.includes('text/html')&&asset.ok&&req.method==='GET') {
        response=new HTMLRewriter().on('head',{element(el){el.append('<script src="/bridge.js" defer></script>',{html:true});}}).transform(response);
        response.headers.delete('ETag');response.headers.delete('Content-Length');
      }
      for(const [k,v] of Object.entries(headers))response.headers.set(k,v);
      response.headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self' ws: wss:; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'");
      return response;
    } catch {return fail('요청을 처리하지 못했습니다. 입력을 확인해 주세요.',400);}
  }
} satisfies ExportedHandler<Env>;
interface RoomState {code:string;index:number;step:number;revision:number;started:number;expires:number}
interface SocketAuth {role:string;exp:number;window:number;count:number}
export class DeckRoom extends DurableObject<Env> {
  private data:RoomState|undefined;
  constructor(private state:DurableObjectState,env:Env){super(state,env);state.blockConcurrencyWhile(async()=>{this.data=await state.storage.get('room');});state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));}
  async fetch(req:Request):Promise<Response> {
    const path=new URL(req.url).pathname;
    if(path==='/create')return this.state.blockConcurrencyWhile(async()=>{
      if(this.data)return fail('이미 있는 방입니다.',409);
      this.data={code:await req.text(),index:0,step:0,revision:0,started:Date.now(),expires:Date.now()+LIFE};
      await this.state.storage.put('room',this.data);await this.state.storage.setAlarm(this.data.expires);return json(this.data,201);
    });
    if(!this.data)return fail('방을 찾을 수 없습니다.',404);
    if(this.data.expires<=Date.now())return fail('만료된 방입니다.',410);
    if(path==='/state')return json(this.data);
    if(path!=='/ws'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return fail('WebSocket 연결이 필요합니다.',426);
    if(this.state.getWebSockets().length>=305)return fail('접속 인원이 찼습니다.',429);
    const [client,server]=Object.values(new WebSocketPair());this.state.acceptWebSocket(server);
    server.serializeAttachment({role:req.headers.get('X-Role')||'audience',exp:Number(req.headers.get('X-Expires')),window:Date.now(),count:0} satisfies SocketAuth);
    server.send(JSON.stringify({type:'state',...this.data}));return new Response(null,{status:101,webSocket:client});
  }
  async webSocketMessage(ws:WebSocket,message:string|ArrayBuffer) {
    await this.state.blockConcurrencyWhile(async()=>{
      const a=ws.deserializeAttachment() as SocketAuth;
      if(!a||a.exp<=Date.now()||!this.data||this.data.expires<=Date.now()){ws.close(4003,'세션 만료');return;}
      if(typeof message!=='string'||message.length>2048){ws.close(1009,'메시지 크기 초과');return;}
      if(Date.now()-a.window>1000){a.window=Date.now();a.count=0;}a.count++;ws.serializeAttachment(a);
      if(a.count>30){ws.close(1008,'요청 횟수 초과');return;}
      let m;try{m=JSON.parse(message);}catch{return;}
      if(a.role!=='host'||m?.type!=='move')return;
      if(!Number.isInteger(m.index)||m.index<0||m.index>999||!Number.isInteger(m.step)||m.step<0||m.step>999)return;
      this.data={...this.data,index:m.index,step:m.step,revision:this.data.revision+1};await this.state.storage.put('room',this.data);
      for(const socket of this.state.getWebSockets()) {
        const auth=socket.deserializeAttachment() as SocketAuth;
        if(auth.exp<=Date.now()){socket.close(4003,'세션 만료');continue;}
        try{socket.send(JSON.stringify({type:'state',...this.data}));}catch{/* disconnected */}
      }
    });
  }
  webSocketClose(ws:WebSocket){try{ws.close(1000);}catch{/* already closed */}}
  webSocketError(ws:WebSocket){ws.close(1011,'연결 오류');}
  async alarm(){for(const ws of this.state.getWebSockets())ws.close(4003,'방 만료');await this.state.storage.deleteAll();this.data=undefined;}
}
