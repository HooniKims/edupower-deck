import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const vars=Object.fromEntries((await readFile('.dev.vars','utf8')).split('\n').filter(x=>/^[A-Z_]+=/.test(x)).map(x=>{const i=x.indexOf('=');return [x.slice(0,i),JSON.parse(x.slice(i+1))];}));
const origin=process.env.TEST_ORIGIN||'http://127.0.0.1:8787';
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const contexts=[],errors=[],checks=[];
async function page(){const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});contexts.push(context);const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));return p;}
const frame=p=>p.frames().find(f=>f.url().includes('/deck/index.html'));
async function state(p){return frame(p).evaluate(()=>window.Deck.state());}
async function waitState(p,index,step){await p.waitForFunction(({index,step})=>{const s=document.querySelector('#deck')?.contentWindow?.Deck?.state();return s?.index===index&&s?.step===step;},{index,step},{timeout:12000});}
async function record(name,fn){await fn();checks.push(name);console.log('PASS',name);}
try{
 const host=await page(),a=await page(),b=await page();
 await host.goto(origin+'/host');await host.locator('#password').fill(vars.HOST_PASSWORD);await host.locator('#login button').click();await host.locator('#create').click();await host.locator('#room-code').waitFor();const code=await host.locator('#room-code').textContent();
 for(const p of [a,b]){await p.goto(origin+'/?code='+code);await p.locator('#join button').click();await waitState(p,0,0);}
 await record('발표자 1 + 청중 2 장·단계 동기화',async()=>{await host.locator('#slide-number').fill('3');await host.locator('#jump button').click();await waitState(a,2,0);await waitState(b,2,0);await host.locator('[data-nav="1"]').click();await waitState(a,2,1);await waitState(b,2,1);});
 await record('iframe 내부 키보드·숫자 이동 동기화',async()=>{await frame(host).locator('body').click({position:{x:5,y:5}});await host.keyboard.press('4');await host.keyboard.press('Enter');await waitState(a,3,0);await waitState(b,3,0);});
 await record('따라가기 잠금과 혼자 보기 분리·복귀',async()=>{await frame(a).locator('body').press('ArrowRight');await waitState(a,3,0);await a.locator('#follow').click();await a.locator('[data-nav="1"]').click();const solo=await state(a);await host.locator('#slide-number').fill('6');await host.locator('#jump button').click();await waitState(b,5,0);assert.equal((await state(a)).index,solo.index);await a.locator('#follow').click();await waitState(a,5,0);});
 await record('청중 네트워크 끊김 후 최신 위치 재연결',async()=>{await b.context().setOffline(true);await host.locator('#slide-number').fill('9');await host.locator('#jump button').click();await waitState(a,8,0);await b.context().setOffline(false);await waitState(b,8,0);});
 await record('발표자 새로고침 후 방·위치 복구',async()=>{await host.reload();await waitState(host,8,0);assert.equal(await host.locator('#room-code').textContent(),code);});
 await record('노트·미리보기·타이머·로컬 QR',async()=>{await host.locator('#notes').filter({hasText:/\S/}).waitFor();await host.waitForFunction(()=>document.querySelector('#preview')?.contentWindow?.Deck?.state().index===9);assert.ok(await host.locator('#join-qr').evaluate(c=>c.width>100));assert.ok(await host.locator('#view-qr').evaluate(c=>c.width>100));assert.match(await host.locator('#timer').textContent(),/^\d+:\d+$/);});
 await record('상시 열람과 URL 토큰 제거',async()=>{const v=await page();const link=await host.locator('#view-url').inputValue(); assert.ok(new URL(link).origin===origin,'share URL must use current origin'); await v.goto(link);assert.ok(new URL(v.url()).search==='', 'view redirect must remove token');await waitState(v,0,0);await v.locator('#slide-number').fill('10');await v.locator('#jump button').click();await waitState(v,9,0);await waitState(a,8,0);});
 await record('비인증 자산·잘못된 토큰 거부',async()=>{const anon=await page();assert.equal((await anon.goto(origin+'/deck/assets/video/opening_bg.mp4')).status(),403);assert.equal((await anon.goto(origin+'/view?k=incorrect')).status(),403);});
 await mkdir('test-results',{recursive:true});
 // Redact the bearer link before recording a screenshot.
 await host.locator('#view-url').evaluate(e=>{e.value='[상시 열람 링크 — 비공개]';});await host.locator('#view-qr').evaluate(e=>{e.style.visibility='hidden';});
 await host.screenshot({path:'test-results/host.png',fullPage:true});await a.screenshot({path:'test-results/audience.png',fullPage:true});
 assert.deepEqual(errors,[]);await writeFile('test-results/browser.json',JSON.stringify({checks,pageErrors:errors},null,2));
 console.log(`${checks.length} browser scenarios passed; page errors: ${errors.length}`);
}finally{await browser.close();}
