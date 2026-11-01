const enc = new TextEncoder();
const b64 = (x: Uint8Array) => btoa(String.fromCharCode(...x)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const un64 = (x: string) => Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const key = (s: string) => crypto.subtle.importKey('raw',enc.encode(s),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
export interface Session {role:'host'|'audience'|'view'; exp:number; room?:string; nonce:string}
export async function issue(secret:string, role:Session['role'], exp:number, room?:string) {
  const payload=b64(enc.encode(JSON.stringify({role,exp,room,nonce:crypto.randomUUID()})));
  return payload+'.'+b64(new Uint8Array(await crypto.subtle.sign('HMAC',await key(secret),enc.encode(payload))));
}
export async function verify(token:string, secret:string|undefined, role:Session['role']):Promise<Session|null> {
  if(!secret || token.length>2048) return null;
  try {
    const [p,s,extra]=token.split('.');
    if(!p||!s||extra||!await crypto.subtle.verify('HMAC',await key(secret),un64(s),enc.encode(p))) return null;
    const data=JSON.parse(new TextDecoder().decode(un64(p))) as Session;
    return data.role===role && Number.isFinite(data.exp) && data.exp>Date.now()?data:null;
  } catch {return null;}
}
export function cookie(req:Request,role:Session['role']) {return req.headers.get('Cookie')?.match(new RegExp('(?:^|;\\s*)edupower_'+role+'=([^;]+)'))?.[1]||'';}
export function setCookie(req:Request,role:Session['role'],token:string,age=43200) {return `edupower_${role}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${new URL(req.url).protocol==='https:'?'; Secure':''}`;}
export async function matches(a:string,b:string) {
  const digest=(s:string)=>crypto.subtle.digest('SHA-256',enc.encode(s));
  const [x,y]=await Promise.all([digest(a),digest(b)]);const u=new Uint8Array(x),v=new Uint8Array(y);let d=0;for(let i=0;i<u.length;i++)d|=u[i]^v[i];return d===0;
}
