# 모션 사전

2026-11-02 · Phase 1 설계안. 아래 코드는 builder에게 전달하는 스니펫이며 구현·실사용·프레임률 검증을 완료한 코드가 아니다. 24개 용어 이름은 BRIEF를 따른다. 로컬 GSAP 3.12.5 코어와 브라우저 SVG API만 전제한다.

## 공통 계약

각 스니펫은 장면 단계 함수 안에서 실행하고 트윈·타임라인을 반환한다. `ctx`는 풍문고 엔진의 장면 문맥, `el`은 해당 장면 안 요소다. 전역 선택자를 피하고 `ctx.$`, `ctx.$$`로 찾는다. 예시 선택자·좌표는 실제 장면에서 정한다. 초기 상태와 최종 상태를 별도로 지정하고 `ctx.instant` 또는 모션 감소 설정에서는 최종 상태를 즉시 적용한다. 반복은 유한 횟수로 제한한다.

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const instant = ctx.instant || reduce;
const duration = n => instant ? 0 : n;
// 모션 감소는 현재 클릭 단계만 완료한다. 다음 단계의 답을 미리 공개하지 않는다.
```

요소의 이벤트 리스너·requestAnimationFrame·반복은 `ctx.onLeave()`에 정리 함수를 등록한다. 함수가 타임라인 안에서 DOM 내용을 바꿀 경우 인쇄·뒤로 이동에도 같은 최종 내용을 명시한다. 실제 측정값은 애니메이션의 중간 숫자와 구분한다.

## 01 Fade

용도: 실사와 핵심 문장 등장. 0.5초, `power1.out`. 감소 모드: 즉시 노출.

```js
return gsap.fromTo(el, {autoAlpha:0}, {autoAlpha:1,duration:duration(.5),ease:'power1.out'});
```

## 02 Slide

용도: 연표의 다음 문서. 0.65초, `power3.out`, 이동 40px. 감소 모드: 제자리 표시.

```js
return gsap.fromTo(el,{x:instant?0:40,autoAlpha:0},{x:0,autoAlpha:1,duration:duration(.65),ease:'power3.out'});
```

## 03 Scale

용도: 큰 질문의 첫 등장. 0.6초, `power2.out`. 감소 모드: 원래 크기.

```js
return gsap.fromTo(el,{scale:instant?1:.94,autoAlpha:0},{scale:1,autoAlpha:1,duration:duration(.6),ease:'power2.out'});
```

## 04 Easing

용도: 전환 시작과 끝을 부드럽게 조절. 0.8초, `power3.inOut`. 감소 모드: 최종 위치. 독립 효과라기보다 각 모션에 적용한 이징을 장별 명세에 기록한다.

```js
return gsap.to(el,{x:420,duration:duration(.8),ease:'power3.inOut'});
```

## 05 Spring

용도: 데이터 점이 자리 잡는 짧은 반응. 0.85초, `elastic.out(1,.55)`. 감소 모드: 크기 1. 물리 시뮬레이션이 아닌 탄성 이징 근사다.

```js
return gsap.fromTo(el,{scale:instant?1:.85},{scale:1,duration:duration(.85),ease:'elastic.out(1,.55)'});
```

## 06 Bounce

용도: 막 표지 데이터 점의 작은 착지. 0.7초, `bounce.out`. 감소 모드: y=0. 실측 그래프에는 적용하지 않는다.

```js
return gsap.fromTo(el,{y:instant?0:-24},{y:0,duration:duration(.7),ease:'bounce.out'});
```

## 07 Duration·Delay

용도: 문장 뒤에 근거를 순서대로 공개. 전체 0.85초, 간격 0.15초, `power2.out`. 감소 모드: 현재 단계 요소 동시 표시.

```js
return gsap.fromTo(ctx.$$('.evidence'),{autoAlpha:0,y:instant?0:18},
 {autoAlpha:1,y:0,duration:duration(.55),stagger:instant?0:.15,ease:'power2.out'});
```

## 08 Loop

용도: 관찰 대상의 호흡을 두 번만 암시. 편도 1.2초, `sine.inOut`. 감소 모드: 반복 없음.

```js
if(instant) return gsap.set(el,{scale:1});
return gsap.fromTo(el,{scale:1},{scale:1.025,duration:1.2,repeat:3,yoyo:true,ease:'sine.inOut'});
```

## 09 Typewriter

용도: 짧은 질문. 글자당 0.045초, 최대 1.8초, `none`. 감소 모드: 완성 문장. 학생 원문은 문자 순서·내용을 바꾸지 않는다.

```js
const chars=ctx.split(el);
if(instant) return gsap.set(chars,{autoAlpha:1});
return gsap.fromTo(chars,{autoAlpha:0},{autoAlpha:1,duration:0,
 stagger:Math.min(.045,1.8/Math.max(1,chars.length)),ease:'none'});
```

## 10 Text Scramble

용도: 영어 막 키워드 1개를 찾는 장면. 0.7초, `none`. 감소 모드: 최종 단어. 학생 발화·수치에는 쓰지 않는다. 플러그인 없는 결정적 대체 구현이다.

```js
const final=el.dataset.final, chars=Array.from(final), state={p:0};
if(instant){el.textContent=final;return gsap.set(el,{autoAlpha:1});}
return gsap.to(state,{p:1,duration:.7,ease:'none',onUpdate(){
 const n=Math.floor(state.p*chars.length);
 el.textContent=chars.map((c,i)=>i<n?c:'·').join('');
},onComplete(){el.textContent=final;}});
```

## 11 Split Text

용도: 대형 핵심 문장의 어절·글자 강조. 0.65초 + 총 stagger 0.25초, `power3.out`. 감소 모드: 문장 원위치. 엔진 `split()`을 쓰며 유료 플러그인을 전제하지 않는다.

```js
const chars=ctx.split(el); // .ch는 inline-block으로 스타일링
return gsap.fromTo(chars,{y:instant?0:28,autoAlpha:0},
 {y:0,autoAlpha:1,duration:duration(.65),stagger:instant?0:{amount:.25},ease:'power3.out'});
```

## 12 Count-up

용도: 확인한 파일 수·자료 묶음 수. 1.2초, `power2.out`. 감소 모드: 최종값. 향상률을 만들지 않는다. 측정값이면 단위와 정확한 최종값은 고정 라벨로 유지한다.

```js
const target=Number(el.dataset.to), decimals=Number(el.dataset.decimals||0), s={v:instant?target:0};
const render=()=>{el.textContent=s.v.toFixed(decimals);};render();
return gsap.to(s,{v:target,duration:duration(1.2),ease:'power2.out',onUpdate:render,onComplete:render});
```

Count-up에 쓰는 `target`과 고정 캡션은 출처의 정밀도를 따른다. 강미선 9/21 성찰의 값은 `0.1℃ 안팎`이며 교사 성찰 기재값이다. 현재 12개 CSV를 독립 계산해 확인한 값처럼 제시하지 않는다. 이 값은 Count-up보다 고정 표기를 우선한다. 모션을 쓰더라도 `안팎`과 `강미선 9/21 자기수업성찰 기재`를 고정하고 최종 상태에 정확히 복원한다. 계약의 `.sig-evidence` 문구도 같은 기준을 적용한다.

## 13 Line Drawing

용도: 실측 CSV 그래프·자료 연결선. 1.4초, `none`. 감소 모드: 전체 선. 좌표는 원자료에서 계산하며 곡선 보간으로 새 극값을 만들지 않는다.

```js
const length=el.getTotalLength();
gsap.set(el,{strokeDasharray:length,strokeDashoffset:instant?0:length});
return gsap.to(el,{strokeDashoffset:0,duration:duration(1.4),ease:'none'});
```

## 14 Morphing

용도: 모티프의 점→연결망 영역 윤곽. 1.0초, `power2.inOut`. 감소 모드: 목표 도형. 점 수와 순서가 같은 SVG polygon 두 벌을 미리 작성한다. 임의 path 문자열을 직접 보간하지 않는다.

```js
// from/to는 같은 개수의 [x,y] 배열. 실제 데이터 도형에는 적용하지 않는다.
const state={p:instant?1:0};
const draw=()=>el.setAttribute('points',from.map((a,i)=>
 `${a[0]+(to[i][0]-a[0])*state.p},${a[1]+(to[i][1]-a[1])*state.p}`).join(' '));
draw();return gsap.to(state,{p:1,duration:duration(1),ease:'power2.inOut',onUpdate:draw,onComplete:draw});
```

## 15 Marquee

용도: 공공데이터의 분야 이름을 한 번 이동. 6초, `none`. 감소 모드: 정지 목록. 출처·수치·날짜는 바깥에 고정한다.

```js
// 동일 폭의 목록 2벌. 두 번째는 aria-hidden. 1회 이동 후 정지.
return gsap.fromTo(el,{x:0},{x:instant?0:-listWidth,duration:duration(6),ease:'none'});
```

## 16 Motion Path

용도: 데이터 점이 측정→검증→지역으로 이동. 1.1초, `power2.inOut`. 감소 모드: 끝 위치. SVG 경로와 데이터 점이 같은 좌표계를 쓴다.

```js
const path=ctx.$('.route'), length=path.getTotalLength(), s={p:instant?1:0};
const draw=()=>{const p=path.getPointAtLength(length*s.p);el.setAttribute('cx',p.x);el.setAttribute('cy',p.y);};
draw();return gsap.to(s,{p:1,duration:duration(1.1),ease:'power2.inOut',onUpdate:draw,onComplete:draw});
```

## 17 Page Transition

용도: 장 전체의 짧은 전환. 0.45초, `power2.out`. 감소 모드: 즉시 교체. 기존 엔진 go의 페이드와 중복하지 않도록 하나만 실행한다.

```js
return gsap.fromTo(ctx.el,{autoAlpha:0,y:instant?0:16},
 {autoAlpha:1,y:0,duration:duration(.45),ease:'power2.out'});
```

## 18 Shared Element Transition

용도: 막 사이 같은 데이터 점의 연속성. 0.9초, `power3.inOut`. 감소 모드: 목표 상태. 아래 `shared`는 장 teardown 밖 stage 레이어의 지속 요소다. 이전 좌표는 stage 좌표로 저장한다.

```js
// 엔진 전환 훅에서 소유. 전환 중 재입력 시 앞 트윈 완료·정리 후 실행.
return gsap.fromTo(shared,{x:oldX,y:oldY,scale:oldScale},
 {x:newX,y:newY,scale:newScale,duration:duration(.9),ease:'power3.inOut',overwrite:true});
```

## 19 Pin·Scrollytelling

용도: 선택 확장. 고정 제목 아래 연표 설명을 넘긴다. 클릭 1단계당 0.65초, `power2.inOut`. 감소 모드: 해당 연표 항목 표시. 이번 발표에서는 물리 스크롤을 필수로 삼지 않으며 아래는 클릭형 연출이다. 실제 스크롤 고정 기능과 구별해서 기록한다.

```js
// .pinned-title은 움직이지 않음. viewport는 overflow:hidden.
return gsap.to(ctx.$('.timeline-strip'),{y:-stepIndex*rowHeight,duration:duration(.65),ease:'power2.inOut'});
```

## 20 Horizontal Scroll

용도: 선택 확장. 자료 묶음을 좌우로 탐색. 0.65초, `power2.inOut`. 감소 모드: 현재 카드만 노출. 무대 전체가 아니라 내부 viewport만 이동한다.

```js
return gsap.to(ctx.$('.horizontal-strip'),{x:-stepIndex*panelWidth,duration:duration(.65),ease:'power2.inOut'});
```

## 21 Magnetic Button

용도: 선택 확장. 발표 전 메뉴에만 적용. 포인터 추종 0.25초, `power2.out`. 감소 모드: 기본 버튼. 키보드 focus와 클릭 영역은 고정한다.

```js
if(instant) return gsap.set(el,{x:0,y:0});
const visual=el.querySelector('.button-visual');
const move=e=>{const r=el.getBoundingClientRect();gsap.to(visual,{x:(e.clientX-r.x-r.width/2)*.1,y:(e.clientY-r.y-r.height/2)*.1,duration:.25,ease:'power2.out',overwrite:true});};
const reset=()=>gsap.to(visual,{x:0,y:0,duration:.25});
el.addEventListener('pointermove',move);el.addEventListener('pointerleave',reset);
ctx.onLeave(()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',reset);gsap.killTweensOf(visual);});
```

## 22 Custom Cursor

용도: 선택 확장. 발표자의 근거 지점 표시. 0.12초, `power1.out`. 감소 모드와 터치: 숨김. 시스템 커서를 없애지 않고 보조 점만 둔다.

```js
if(instant) return gsap.set(el,{autoAlpha:0});
const stage=ctx.el.closest('.stage');
const move=e=>{const r=stage.getBoundingClientRect();gsap.to(el,{x:(e.clientX-r.left)*1920/r.width,y:(e.clientY-r.top)*1080/r.height,duration:.12,ease:'power1.out',overwrite:true});};
stage.addEventListener('pointermove',move);
ctx.onLeave(()=>stage.removeEventListener('pointermove',move));
```

## 23 3D Tilt

용도: 질문 카드의 첫 등장. 0.7초, `power3.out`. 감소 모드: 회전 0. 부모 perspective 1200px, 카드 읽기 상태는 평면이다.

```js
return gsap.fromTo(el,{rotationY:instant?0:-7,rotationX:instant?0:3,autoAlpha:0},
 {rotationY:0,rotationX:0,autoAlpha:1,duration:duration(.7),ease:'power3.out'});
```

## 24 Confetti

용도: 마지막 데이터 점 12개가 작게 흩어진 뒤 정지. 1.2초, `power1.out`. 감소 모드: 숨김. 위치는 고정 규칙으로 정해 인쇄 결과를 재현한다.

```js
const dots=ctx.$$('.finale-drop');
if(instant)return gsap.set(dots,{autoAlpha:0});
return gsap.fromTo(dots,{y:0,autoAlpha:.7,scale:.7},{x:i=>(i-5.5)*18,y:i=>60+(i%3)*16,
 rotation:i=>(i%2?1:-1)*30,autoAlpha:0,scale:1,duration:1.2,stagger:.025,ease:'power1.out'});
```

## 사용 계획과 검증

우선 사용 계획은 01~18, 23~24의 20개다. 19~22는 발표 흐름에 필요할 때만 넣는다. BRIEF의 최소 16개 조건은 Phase 4에서 장·단계·동작 증거를 대조해 판정한다. 장면 명세에는 용어뿐 아니라 대상과 시작·끝 상태를 기록한다. `Easing`, `Duration·Delay`만 별도 효과처럼 부풀려 세지 않도록 실제 동작을 확인한다.

BRIEF 8절에 따라 모든 장의 첫 1~2초에 대형 타이포와 짧은 모션을 배치한다. 이후에는 정지해서 읽는다. 모션 감소 모드에서도 첫 문장과 증빙의 정보 순서는 같다.

[GSAP 공식 트윈 문서](https://gsap.com/docs/v3/GSAP/gsap.to()/)의 기본 API와 로컬 `deck.js`의 단계 계약을 참고했다. Spring은 탄성 이징 근사, Pin은 클릭형 연출, 모핑은 점 보간 구현안이다. 지정 영상은 접근 제한으로 직접 검토하지 못했으며 용어·범주는 BRIEF의 목록을 따랐다.

## 시그니처 구현 경계

BRIEF 11절의 `sig-opening`, `sig-chapter`, `sig-climax`, `sig-ending`은 Claude가 직접 구현한다. 이 문서의 해당 동작은 감독에게 넘기는 참고안이다. builder는 마크업·텍스트·자료와 엔진 연결만 담당한다. 실제 장별 용어 배정과 16개 이상 사용 판정은 감독의 구현 결과를 합쳐 확인한다. 중심 모티프는 데이터 점·선·연결망이며, 국어 교사 김형훈의 첫 질문과 마지막 답을 잇는다.

## 확정된 시그니처 계약

Claude 제작 파일은 `_orchestration/claude_signature/`에 있으며 Phase 3에서 builder가 복사·로드한다. 지금은 복사하거나 구현하지 않는다. 정확한 마크업은 같은 폴더의 `CONTRACT.md`를 따른다. JS 순서는 `scenes.js` → `scenes-signature.js` → `deck.js`, CSS는 `signature.css`를 마지막에 둔다. 폰트 패밀리 이름은 `"Paperlogy"`다.

총 단계 수는 opening 3, chapter 1, climax 4, ending 4다. 진입 단계를 포함한 수이며 내부 다음 클릭은 2·0·3·3회다. 이 사전의 스니펫으로 시그니처 단계를 추가하거나 대체하지 않는다. 막 강조색은 ki `#7c9bff`, seung `#33e1d0`, jeon `#f4ff6a`, gyeol `#ffb35c`로 고정한다. 밝은 배경 본문은 짙은 글자색을 쓰고 이 색은 장식과 구분한다.

BRIEF 12절의 라이브 배포는 GATE 2 이후 Phase 5 범위다. 현재 미착수이며 Phase 1 설계 검토만 보완했다.

## climax 4단계와 목적 달성 표

최신 계약은 `.sig-quote blockquote`의 첫 결론 → `data-to`의 바뀐 결론 → 깨달음 → 핵심어 하이라이트다. `.sig-evidence`를 추가하고 교사 성찰의 수치·캡션을 함께 보여 준다. `data-to`가 없으면 3단계가 되므로 본 덱에서는 누락하지 않는다. 이 장의 내부 다음 클릭은 3회, 다음 장 이동은 별도다. 현재 코드는 구현하지 않았다.

성과 마지막의 목적 달성 매트릭스는 목적 나·다와 심사 3항목의 5행이다. 상세 설계는 `style_guide.md`를 따른다. 진입에서 첫 행에 초점을 맞추고 이후 클릭마다 다음 행 하나를 펼친다. 목적 원문은 보존하고 실제 확보 근거에만 체크 선을 그린다. Line Drawing 0.4초, Fade 0.35초, Slide 0.45초 뒤에 읽는 상태를 유지한다. 모션 감소 모드도 같은 정보 순서를 유지한다.
