# 시그니처 장면 마크업 규약 (Claude 제작 → Codex builder가 따름)

파일: `scenes-signature.js`, `signature.css` → builder가 `deck/js/`, `deck/css/`로 **복사**하고 `index.html`에서
`scenes.js` 다음, `deck.js` 앞에 `scenes-signature.js`를 로드한다. `signature.css`는 마지막 CSS로 로드.
폰트 패밀리 이름은 반드시 `"Paperlogy"`(굵기 100~900 @font-face)로 등록한다. 캔버스 입자 글자가 이 이름을 쓴다.
아래 문구는 예시이며, 실제 문구는 스토리보드 확정본으로 바꾼다. 클래스 이름과 구조는 바꾸지 않는다.

## sig-opening (단계 3: 질문 → 입자 글자 + 제목 → 팀)
```html
<section class="slide dark" data-scene="sig-opening" data-form-text="첫줄|둘째줄" data-form-size="190">
  <video class="sig-bgvideo" src="assets/video/opening_bg.mp4" poster="assets/video/opening_bg.jpg" muted loop playsinline preload="auto"></video>
  <div class="sig-veil"></div>
  <canvas class="sig-field"></canvas>
  <p class="sig-kicker">2026 강서양천 학교교육력 제고 연구교원(팀) 성과발표회</p>
  <h2 class="sig-question">국어 교사가, 왜 데이터 수업을?</h2>
  <h1 class="sig-title"><span class="l thin">AI 디지털 기반</span><span class="l"><em>글로벌 데이터 사이언스</em>를 활용한</span><span class="l">중3 융합 교육과정 모델 개발</span></h1>
  <p class="sig-sub">등촌중학교 · 학교교육력 제고 연구 4팀</p>
  <ul class="sig-team"><li class="school">등촌중학교</li><li>강미선<small>과학</small></li><li>이강실<small>과학</small></li><li>김형훈<small>국어·정보</small></li></ul>
  <aside class="notes">…</aside>
</section>
```
- `data-form-text`: 입자가 모여 만드는 짧은 문구(`|`로 줄바꿈, 줄당 6자 내외).

## sig-chapter (단계 1)
```html
<section class="slide dark" data-scene="sig-chapter" data-act="ki|seung|jeon|gyeol">
  <div class="sig-han"></div>               <!-- JS가 한자 SVG를 채움 -->
  <p class="sig-act-en">WHY</p>
  <h2 class="sig-act-title">짧은 막 제목<br>두 줄까지</h2>
  <p class="sig-act-sub">이 막에서 다룰 블록</p>
  <aside class="notes">…</aside>
</section>
```
- 막 색: ki `#7c9bff`, seung `#33e1d0`, jeon `#f4ff6a`, gyeol `#ffb35c` (스타일 가이드의 막 강조색과 맞춘다. 바꾸려면 Claude에게 요청).

## sig-climax (단계 4: 처음 결론 → 원자료로 바뀐 결론 → 깨달음 → 핵심어 하이라이트) — 근거: 강미선 9/21 성찰(BRIEF 14절)
```html
<section class="slide dark" data-scene="sig-climax">
  <canvas class="sig-field"></canvas>
  <div class="sig-sweep"></div>
  <figure class="sig-quote">
    <blockquote data-to="“온도는 비슷하게 떨어졌는데 흐림만 달랐다”">“연기가 많을수록 흐려진다”</blockquote>
    <figcaption>3학년 학생들의 결론 · 강미선 자기수업성찰 평가서(2026. 9. 21.)</figcaption>
  </figure>
  <div class="sig-evidence"><b>0.1℃</b><span>조건별 온도 폭 차이 · 학생 로데이터 재검증</span></div>
  <h2 class="sig-insight">후배의 말로 다시 설명할 때,<br>개념이 정말 <em>자기 것</em>인지 드러났다</h2>
  <p class="sig-insight-sub">내용의 정확성은 과학이, 사회와 시간은 국어가, 판단은 학생에게</p>
  <aside class="notes">…</aside>
</section>
```
- `data-to`가 없으면 결론 모핑 단계가 빠지고 3단계로 동작한다.

## sig-ending (단계 4: 첫 질문 → 답으로 모핑 → 마지막 문장 → 감사)
```html
<section class="slide dark" data-scene="sig-ending">
  <canvas class="sig-field"></canvas>
  <p class="sig-echo" data-from="오프닝 질문과 같은 문장" data-to="그 질문에 대한 답">오프닝 질문과 같은 문장</p>
  <h2 class="sig-final">마지막 한 문장의 <em>핵심어</em></h2>
  <p class="sig-thanks">감사합니다</p>
  <p class="sig-credits">등촌중학교 학교교육력 제고 연구 4팀 · 강미선 · 이강실 · 김형훈</p>
  <aside class="notes">…</aside>
</section>
```

배경 이미지가 필요하면 각 section 첫 자식으로 `<img class="sig-bgimg" src="assets/img/gen/....png" alt="">`를 넣는다(화면 혼합으로 흐리게 깔림).
