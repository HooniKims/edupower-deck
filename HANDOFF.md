# HANDOFF — 2026 학교교육력 제고 성과발표회 (등촌중 연구 4팀)

> 다른 프로젝트·다른 세션에서 이 작업을 이어받기 위한 인수인계서.
> 최종 갱신: 2026-11-10 · 마지막 배포·커밋: 2026-11-02 08:49 (`bd610ea`) · 발표: 2026-11-02 09:00 (완료된 행사)
> 작성: Claude(감독·오케스트레이터). 실행은 Codex 2개(herdr 오른쪽 pane)가 분담했다.

---

## 0. 30초 요약

- **무엇**: 「AI 디지털 기반 글로벌 데이터 사이언스를 활용한 중3 융합 교육과정 모델 개발」 성과발표(30분·36장) **브라우저 모션그래픽 덱** + **실시간 발표 동기화 웹앱** + **발표 대본 PDF(40쪽)**.
- **어디서 보나**
  - 청중 입장: <https://edupower.alluser.kr> (발표자 화면의 입장 코드·QR)
  - 발표자: <https://edupower.alluser.kr/host> (비밀번호는 루트 `배포_비밀정보.txt`)
  - 상시 열람(누구나): <https://edupower.alluser.kr/view>
  - 오프라인: `deck/start.command` 더블클릭
  - 대본: 루트 `발표대본.pdf`
- **저장소**: <https://github.com/HooniKims/edupower-deck> (private, `main`)
- **Cloudflare**: Worker `edupower-deck`, 계정 `Greenguyhh@gmail.com's Account` (`85fa32a1dd19aa5344093b98e12d291a`), 존 `alluser.kr`, 커스텀 도메인 `edupower.alluser.kr`
- **상태**: 36장 모두 겹침 0·콘솔 오류 0(자동 검사), 원고 검증 통과(36장·1,800초·본문 8,557자), 운영 사이트 브라우저 시나리오 8/8 통과(11/02 기준).

---

## 1. 폴더 지도 (프로젝트 루트 `/Users/greenguyhh/Desktop/Codex_Work/261101_교육력제고_성과발표회`)

| 경로 | 내용 | Git |
|---|---|---|
| `deck/` | 오프라인 덱(1920×1080, GSAP). `index.html`은 **생성물** | ✅ |
| `deck/build/build_deck.py` | `story_data.json` → `deck/index.html` 생성기 | ✅ |
| `deck/js/` | `deck.js`(엔진), `scenes.js`·`scenes-research.js`(일반 장면), `scenes-signature.js`(시그니처 4종), `bg-motion.js`(움직이는 배경), **보정 모듈** `claude-s03/s04/s07/docfocus.js`, `codex-s22/s28/s32/s34.js` | ✅ |
| `deck/css/` | `fonts.css` → `research.css` → `bg-motion.css` → `signature.css` → **`claude-fixes.css`(마지막, 보정 전용)** | ✅ |
| `deck/assets/` | `docs/`(문서 컷 PNG), `photos/`(실험 사진 사본), `img/paper/PA01~14.png`(종이 디오라마), `img/gen/`(구 어두운 이미지, 미사용), `video/`(배경·내용 영상), `fonts/PretendardVariable.woff2` | ✅ |
| `live/` | Cloudflare Worker + Durable Object 앱. `live/public/deck/`는 sync 결과물(.gitignore) | ✅ |
| `_orchestration/storyboard/story_data.json` | **원고·화면 문구·단계·출처·시그니처 문구의 단일 원천** | ✅ |
| `_orchestration/storyboard/render_story.py` / `validate_story.py` | 대본·스토리보드 재생성 / 시간·단계·인용 검증 | ✅ |
| `_orchestration/script/` | `발표대본.md`·`.html`·`.pdf`, `notes_fragments.html` | ✅ |
| `_orchestration/claude_signature/` | 시그니처 장면 원본(`scenes-signature.js`, `signature.css`, `CONTRACT.md`) — 빌드 시 `deck/`로 복사 | ✅ |
| `_orchestration/BRIEF.md`, `STATUS.md` | 작업지시서(1~16절, 결정 이력) / 진행 기록 | ✅ |
| `_orchestration/qa_claude/` | 검수 도구(`overlap.js`, `walk.js`, `few2.js`, `sheet.py`)·설계서(`REDESIGN_02.md`, `ART_02.md`, `FEEDBACK_01.md`)·캡처 | 일부 |
| `_orchestration/research/` | 근거 사실표·연표·문서 컷·사진 목록·센서 데이터·HWP 추출본 | ❌(로컬만) |
| `_orchestration/serve.js` | Range 지원 Node 정적 서버(영상 재생용) | ✅ |
| `_orchestration/fetch_bg.sh` | Higgsfield 결과 URL → 다운로드 → 1080p 핑퐁 루프·포스터 | ✅ |
| `design/` | 영상 후보·프롬프트·크레딧 기록(`video_prompts.md`, `bg_video_urls.txt`, `higgsfield_balance.txt`) | ❌ |
| `발표대본.pdf` | 인쇄용 대본 40쪽(사본은 `_orchestration/script/`) | 사본만 ✅ |
| `배포_비밀정보.txt` | 발표자 비밀번호·VIEW_TOKEN (chmod 600) | ❌ **절대 커밋 금지** |
| `2026-10-30_교육력제고_카카오톡자료/`, `260914_교육력제고_실험/`, `260521_교내기후탐구/` | 원자료(대화·사진·영상) — 읽기 전용 | ❌ |

`.gitignore`는 **허용 목록 방식**(필요한 것만 `!`로 포함). 새 폴더를 저장소에 넣으려면 `.gitignore`에 명시해야 한다.

외부 원자료(읽기 전용, 수정 금지):
- `~/Desktop/Codex_Work/7.260824_교육력제고,AI중점학교_관련_공개수업/` — 공문·가산점부여계획·연구계획서·중간점검·회의록·지도안·성찰 평가서·센서 CSV·패들렛
- `~/Desktop/Codex_Work/15.풍문고_강의자료/deck/` — 엔진 원형(deck.js, GSAP), `tools/export/node_modules/playwright-core`(검수용)
- 스타일 참고 `HooniKims/alluser-live-class`(private). 이전 세션 클론은 scratchpad에 있어 사라졌을 수 있음 → 필요 시 `gh repo clone HooniKims/alluser-live-class`

---

## 2. 수정 → 배포 표준 절차

```sh
cd /Users/greenguyhh/Desktop/Codex_Work/261101_교육력제고_성과발표회

# 1) 원고 수정은 반드시 story_data.json에서 (paras[i] 바꾸면 steps[i].text도 같이)
python3 _orchestration/storyboard/render_story.py      # 대본·스토리보드·노트 재생성
python3 _orchestration/storyboard/validate_story.py    # 결과: _orchestration/storyboard/story_validation.json

# 2) 덱 재생성 (시그니처를 고쳤다면 먼저 복사)
cp _orchestration/claude_signature/scenes-signature.js deck/js/
cp _orchestration/claude_signature/signature.css deck/css/
python3 deck/build/build_deck.py

# 3) 로컬 확인 (영상 Range 지원 서버)
node _orchestration/serve.js deck 8810 &        # http://127.0.0.1:8810/index.html
PW=/Users/greenguyhh/Desktop/Codex_Work/15.풍문고_강의자료/tools/export/node_modules/playwright-core
node _orchestration/qa_claude/overlap.js $PW http://127.0.0.1:8810/index.html /tmp/overlap.json   # "문제 있는 장 0" 이어야 함

# 4) 배포
cd live && npm run sync-deck && npm run build && npx wrangler deploy

# 5) 커밋 (author는 사용자, Co-Authored-By 줄 유지)
cd .. && git add -A && git commit -m "..." && git push
```

**검증 규칙(validate_story.py)**: 장별 `speech_seconds_at_300`(=글자수/5) ≤ `seconds`, 블록별 합 고정(240/360/540/420/240초 = 4·6·9·7·4분), 총 1,800초, 본문 8,500~9,000자, `protected_quotes`가 문단에 원문 그대로 존재, `len(steps)==len(cues)==len(paras)`. 원고를 늘리면 같은 블록 안에서 `seconds`를 재배분해야 한다(이전 세션은 파이썬으로 "여유 있는 장에서 1초씩 이동" 방식 사용).

**대본 PDF 재생성**: `render_story.py` 실행 후 `_orchestration/script/발표대본.html`을 Chrome 헤드리스로 A4 인쇄(이전엔 Codex가 수행). 원고를 바꾸면 PDF도 다시 만들어야 한다.

---

## 3. 덱 구조

### 엔진 규약 (`deck/js/deck.js`, 풍문고 덱 기반)
- `SCENES[장면이름](ctx)` → **단계 함수 배열**. 단계 함수는 GSAP 타임라인을 반환. `x.instant`이면 엔진이 `progress(1)`로 끝 상태로 보냄(뒤로 가기·인쇄).
- 장 이탈 시 `gsap.context` revert + `innerHTML` 원복 → 무한 루프는 `ctx.onLeave()`에서 kill.
- 키: →/Space/클릭 다음, ← 이전, N 노트, F 전체화면, 숫자+Enter 이동. `Deck.go(index, step)`, `Deck.next()` 전역 API(라이브 앱 브리지가 사용).

### 보정 모듈 패턴 (새 연출을 넣을 때 이 방식 권장)
기존 장면 코드를 건드리지 않고, `SCENES[이름]`을 감싸 **특정 장 id일 때만** 단계별 타임라인을 덧붙인다.
```js
const base = SCENES["process"];
SCENES["process"] = (c) => {
  const steps = base(c) || [];
  if (c.el.id !== "s04") return steps;
  const extra = [ (x)=>tl0, (x)=>tl1, (x)=>tl2 ];
  return steps.map((fn,i)=>(x)=>{ const r=fn(x), m=extra[i]?.(x); if(!m) return r; if(r?.add){ r.add(m,0); return r;} return m; });
};
```
새 파일은 `build_deck.py`의 script 태그 목록(`claude-docfocus.js` 뒤)에 추가하고, 스타일은 `claude-fixes.css` 끝에.

### 시그니처 장면 (Claude 원본: `_orchestration/claude_signature/`)
| 장면 | 단계 | 내용 |
|---|---|---|
| `sig-opening`(1장) | 3 | 종이 디오라마 배경 영상 → 질문 "한 교실의 실험이 / 학교의 힘이 될 수 있을까?" 스크램블 → 질문 글자 흩어짐 + 입자가 "교실에서 / 학교로" 형성(왼쪽 여백, `data-form-x=760`) → 연구 제목 마스크 리빌 → 팀 칩 |
| `sig-chapter`(2·8·19·29장) | 1 | 종이 패널 와이프 → 초대형 숫자 01~04 획 그리기 → 영문 키워드(WHY/DESIGN/LISTEN/NEXT) 스크램블 → 제목 글자 플립 → 4막 진행선 |
| `sig-climax`(24장) | 4 | "연기가 많을수록 흐려진다" 타자기 → "온도는 비슷하게 떨어졌는데 흐림만 달랐다" 모핑 + 0.1℃ 칩 → 깨달음 문장 → 핵심어 머스터드 형광펜 |
| `sig-ending`(36장) | 4 | 첫 질문 재등장 → "네, 함께 고쳐 쓴 수업이라면" 모핑 → "함께 설계하고 함께 검증한 수업이, 학교의 교육력이 됩니다" → 감사·크레딧 |

- 문구는 `story_data.json`의 `signature.sNN.fields/attrs`에서 빌드 시 주입. 질문의 줄바꿈은 `|`(스크립트가 `\n`/`<br>`로 처리).
- `CONTRACT.md`의 막 색·Paperlogy 서술은 **구버전**(현재: Pretendard, 막 색 01 `#1f5c5a` · 02 `#6f7f62` · 03 `#e2725b` · 04 `#c99a3a`).

### 36장 구성
| 장 | 제목 | scene | 레이아웃 | 초 | 단계 | 보정 |
|---|---|---|---|---|---|---|
| 01 | 한 교실의 실험이 학교의 힘이 될 수 있을까? | sig-opening | – | 61 | 3 | |
| 02 | 01. 교실의 질문에서 | sig-chapter | – | 23 | 1 | |
| 03 | 두 가지 목적을 약속합니다 | doc-focus | T15 마스크 타이포 | 60 | 3 | `claude-s03.js` 추진 목적 나·다만 크롭·형광펜 |
| 04 | 계획부터 공개와 성찰까지 | process | T7 | 48 | 3 | `claude-s04.js` 단계별 박스 강조·팀 가지·"오늘 이 자리" |
| 05 | 세 가지 질문 | doc-score | T16 스택 워드 | 48 | 2 | |
| 06 | 우리가 만들려던 수업 | doc-purpose | T3 분할 | 61 | 3 | |
| 07 | 세 교사의 역할 | team-network | T12 | 54 | 3 | `claude-s07.js` 레이저(강미선·이강실→학생 / 김형훈→학생 / 전체) |
| 08 | 02. 함께 고쳐 쓴 수업 | sig-chapter | – | 24 | 1 | |
| 09 | 먼저 관찰하고 기록하기 | doc-lesson | T2 문서 카메라 | 61 | 3 | `claude-docfocus.js` 실제 문장 줌·형광펜 |
| 10 | AI와 원자료를 함께 놓기 | prompt-cards | T6 3D 카드 | 58 | 3 | |
| 11 | 청중에게도 할 일을 주기 | doc-listening | T17 말풍선 | 59 | 3 | |
| 12 | 과정을 평가한다는 약속 | doc-assessment | T9 세로쓰기 | 43 | 3 | |
| 13 | 봄부터 이어진 탐구 | timeline-photo | T4 숫자 15 | 57 | 3 | |
| 14 | 회의에서 남긴 약속 | meeting-cut | T2 | 42 | 3 | `claude-docfocus.js` |
| 15 | 바뀐 계획을 남기기 | version-path | T11 전후 | 46 | 3 | |
| 16 | 동료가 짚어 준 질문 | consult-cut | T13 낭독 하이라이트 | 45 | 3 | |
| 17 | 실험이 남긴 기록 | photo-collage | T8 모자이크 | 48 | 3 | 생성 영상 칸은 맨 앞+AI 표기, 마지막 확장은 실제 사진 P10 |
| 18 | 같은 조건인가 묻기 | sensor-chart | T10 실측 차트 | 45 | 3 | |
| 19 | 03. 설명을 듣는 자리 | sig-chapter | – | 15 | 1 | |
| 20 | 9월 21일의 자리 | poster-route | T15 "9.21" | 45 | 3 | `claude-docfocus.js` 포스터 9.21 칸 확대·대상/장소 형광펜 |
| 21 | 발표와 질문을 지킨 시간 | cue-route | T7 세로 | 54 | 3 | |
| 22 | 자료를 다시 확인한 준비 | data-compare | T11 | 34 | 3 | `codex-s22.js` |
| 23 | 확인한 사실과 남은 질문 | comparison | T18 분류 | 45 | 3 | |
| 24 | 원자료를 열자 결론이 달라졌습니다 | sig-climax | – | 64 | 4 | |
| 25 | 학생이 달라진 지점 | evidence-level | T1 키네틱 | 61 | 3 | |
| 26 | 학생이 남긴 자료 | student-artifact | T19 돋보기 | 54 | 3 | |
| 27 | 질문을 돕는 교사의 역할 | reflection-cut | T13 | 63 | 3 | |
| 28 | 공동 설계가 남긴 변화 | teacher-change | T5 마키 | 68 | 3 | `codex-s28.js` 문서 튀어나와 확대 |
| 29 | 04. 다음 교실로 | sig-chapter | – | 17 | 1 | |
| 30 | 함께 쓸 수업 자산 | asset-package | T6 | 73 | 3 | |
| 31 | 목적 달성 매트릭스 | purpose-matrix | T14 체크 | 84 | 5 | 마지막 단계 5행 체크 보장(scenes-research.js 패치) |
| 32 | 자기 질문을 하나 더 | next-question | T11 | 53 | 3 | `codex-s32.js` |
| 33 | 변화를 확인할 도구 | assessment-next | T3 | 44 | 3 | |
| 34 | 교류를 이어 갈 조건 | exchange-next | T12 | 47 | 3 | `codex-s34.js` 교실↔미국 학교 레이저 |
| 35 | 다음 국어 시간의 과제 | classroom-next | T16 | 51 | 3 | |
| 36 | 처음 질문에 답하기 | sig-ending | – | 45 | 4 | |

5블록: ① 교육력 제고란(1~5) ② 중점 준비(6~12) ③ 진행(13~24) ④ 성과(25~31) ⑤ 발전 과제(32~36).
장면 유형 T1~T19 정의는 `_orchestration/qa_claude/REDESIGN_02.md` §3.

### 디자인 시스템 (사용자 확정)
- **종이 질감 테마**(alluser-live-class 계열): 크림 `#f6f3eb`/`#fffdf8`, 흑연 `#262724`, 보조 `#686b63`, 청록 `#1f5c5a`, 세이지 `#6f7f62`, 코랄 `#e2725b`, 머스터드 `#d6a84a`. SVG feTurbulence 노이즈 오버레이.
- **폰트: Pretendard Variable 단일**(가변 굵기 45~920 — 굵기 자체를 애니메이션). Paperlogy는 폐기.
- 이미지: 종이 디오라마 스타일 `img/paper/PA01~PA14.png`(Codex 내장 이미지 생성, 프롬프트 `_orchestration/qa_claude/ART_02.md`).
- 모든 장 `.bg-motion` 움직이는 배경: 영상 `bg_PA01~05·PA14.mp4` 또는 코드 배경(flow/mesh/wave).
- 텍스트·미디어 존 분리(겹침 0)가 필수 조건.

---

## 4. 라이브 앱 (`live/`)

- 구조: Cloudflare Worker(`src/index.ts`, `src/auth.ts`) + Static Assets(`public/`) + Durable Object `DeckRoom`(WebSocket 동기화). `run_worker_first: true`.
- 라우트: `/`(청중 입장), `/host`(발표자: 덱 조작·노트·다음 장 미리보기·타이머·입장 코드/QR·상시 열람 링크), `/view`(상시 열람 — **토큰 없이 접근 시 열람 쿠키 자동 발급**, 사용자 요청), `/api/login|logout|session|links|rooms|join`, `/api/rooms/<CODE>`(WS).
- 인증: HttpOnly·SameSite 쿠키, 같은 출처 검사, 비밀번호 상수시간 비교. **세션 서명 키 = HOST_PASSWORD**(별도 SESSION_SECRET은 사용자 요청으로 제거). HOST_PASSWORD 최소 8자.
- 자산 보호: 인증(발표자/청중/열람 쿠키) 없이 `/deck/*` 요청은 403. 단 `/view`가 공개이므로 사실상 **덱 전체 공개 상태**(학생 사진·문서 컷 포함) — 사용자 결정.
- Secrets(Cloudflare에만): `HOST_PASSWORD`, `VIEW_TOKEN`. 값은 `배포_비밀정보.txt`.
- 덱 반영: `npm run sync-deck`(deck/ → public/deck/, 25MiB 초과·심볼릭 링크 거부) → `npm run build` → `npx wrangler deploy`.
- 테스트: `npm run typecheck`, `npm test`(통합 26), `npm run test:ui`(브라우저 8, `.dev.vars` 사용). 운영 대상으로 돌릴 땐 `TEST_ORIGIN=https://edupower.alluser.kr` + 비밀번호 파일 경로 치환(이전 세션은 임시 사본 `tests/_prod_tmp.mjs` 만들어 실행 후 삭제). `/view` 무토큰 변경 이후 "상시 열람과 URL 토큰 제거" 시나리오는 기대값 수정이 필요할 수 있음.
- wrangler 로그인: `npx wrangler login --browser=false` → 출력 URL을 ego lite 브라우저(Cloudflare 로그인됨)에서 열어 Authorize. 토큰은 `~/Library/Preferences/.wrangler/config/default.toml`.

---

## 5. 자산·영상 (Higgsfield)

- Higgsfield MCP는 **Codex 쪽에만** 연결(`~/.codex/config.toml`의 `[mcp_servers.higgsfield]`, `startup_timeout_sec=180`, `tool_timeout_sec=900` 추가해 30초 타임아웃 해결).
- **영상은 항상 720p**(사용자 고정 규칙), Kling 4 최저가(표준·5초·후보 1개), 루프·해상도는 `_orchestration/fetch_bg.sh`(ffmpeg 1080p lanczos + 정방향/역방향 핑퐁, 무음, faststart).
- 크레딧: 잔액 **178.75**(11/02 07:47), 이 프로젝트 사용 101.25.
- 영상 목록: `opening_bg`(=PA01 영상), `bg_PA01~05`, `bg_PA14`(엔딩), `cv01_condense`(병 속 종이 구름 — 원본 왼쪽 위 **무의미 영문 글자를 잘라냄**), `cv02_stage`(종이 무대 설명·질문, 20장 숫자 속·21장 배경).
- Codex 샌드박스는 외부 DNS가 막혀(일반 모드) 결과 URL을 못 받는다 → URL만 `design/bg_video_urls.txt`에 적게 하고 Claude가 `fetch_bg.sh`로 내려받는 방식을 썼다. Higgsfield `sandbox_exec`(원격 실행)는 쓰지 말 것.
- 11/02 07:5x에 `higgsfield.ai`가 127.0.0.1로 해석되는 일시적 DNS 문제(Tailscale MagicDNS 100.100.100.100 경유)가 있었음 → 잠시 후 정상화. 재발 시 `dig @1.1.1.1`로 확인.

---

## 6. 사실·표현 원칙 (사용자 지시 누적 — 반드시 지킬 것)

1. **한자 起承轉結 금지** — 막 번호 01~04(+WHY/DESIGN/LISTEN/NEXT)로.
2. **점수 배점(30·30·40)·"가산점" 표현 화면·대본 금지**. 공문 파일명 `01_가산점부여계획_…pdf`는 빌드에서 "강서양천교육지원청 학교교육력 제고 계획(2026)"으로 치환(`build_deck.py`의 `DISPLAY_RENAME`). 3장은 공문 '추진 목적' **나·다 문장만** 보여 준다.
3. **성과발표회 프레임**: 사업 목적 나("학교교육의 질적 수준 향상에 기여")·다("교원전문성 신장")와 세 질문(새로운가·타당한가·다른 교실로 이어지는가)을 **달성했다**는 근거 중심. 스스로 성과를 깎는 단서는 화면·낭독에서 빼고 노트로.
4. 첫 질문은 과학·사업 취지 중심: **"한 교실의 실험이 학교의 힘이 될 수 있을까?"** (구 "국어 교사가 왜 데이터 수업을?"은 폐기).
5. 클라이맥스 근거는 **강미선 9/21 자기수업성찰 평가서**(김형훈 것 아님). ⚠️ `7.260824…/…평가서(9월21일_강미선).hwpx`는 **9/9 AI중점 평가서의 복사본(해시 동일)** — 근거는 같은 이름의 `.hwp` 원본(kordoc 추출본 `_orchestration/research/kms_0921_reflection.md`).
6. "병 속 구름·우리 하늘"은 진행 블록의 한 사례일 뿐 중심 모티프 아님. 중심은 융합수업의 목적·목표·지향점.
7. 지어낸 수치·학생 발화 금지. 인왕중 참관 수치(+32% 등)·AI중점학교 산출물(9/8 기후백서, 9/9 히말라야 서논술형)은 교육력제고 성과로 섞지 않는다.
8. 원문 인용(`protected_quotes`)·공문·수치는 윤문하지 않는다. 그 외 모든 한국어 문장은 윤문 스킬 전부 적용(humanize-korean, korean-humanizer, humanizer, review-ai-expressions, patina(CLI 타임아웃 시 patina-detector 에이전트), humanize-scan). 이력: `_orchestration/humanize/`.
9. 생성 이미지·영상에는 `AI 생성` 표기, 실제 자료처럼 캡션 달지 않기. 학생 얼굴 크게 나온 사진 15장은 미사용(목록: GATE 1 STATUS·`photo_catalog.md`).
10. 발표자는 국어 교사 김형훈(1인칭), 팀 강미선(팀장·과학)·이강실(과학)·김형훈(국어·정보).

---

## 7. 작업 환경·도구 메모

- **herdr**: 같은 탭 `w8` — `w8:p1` Claude(감독), `w8:p2` Codex A, `w8:p3` Codex B(에이전트 이름 `video`). 제어: `herdr agent prompt <pane> "..." [--wait]`, 작업 중 추가 지시는 `herdr pane send-text` + `herdr pane send-keys <pane> enter`, 상태 `herdr agent get`. `/new` 직후 바로 prompt를 보내면 유실되니 몇 초 기다릴 것.
- **⚠️ Codex가 현재 YOLO 모드**: `~/.codex/config.toml` 맨 위에 `approval_policy = "never"`, `sandbox_mode = "danger-full-access"`가 들어가 있다(사용자 요청). 원래대로 되돌리려면 백업 `~/.codex/config.toml.bak-yolo-0738`을 참고해 두 줄 삭제. 실행 중 세션을 YOLO로 바꿀 땐 `codex resume <세션ID> --dangerously-bypass-approvals-and-sandbox`(세션 ID는 `~/.codex/sessions/2026/11/*/rollout-*-<ID>.jsonl`).
- Codex(일반 모드) 제약: 외부 네트워크·Chrome 실행 불가 → 브라우저 QA는 Claude가 `playwright-core`(풍문고 `tools/export/node_modules`) + 시스템 Chrome(`channel: "chrome"`)으로. YOLO 모드에선 Codex도 가능.
- Python `http.server`는 영상 Range 요청에서 끊김 → `_orchestration/serve.js` 사용.
- HWP 텍스트 추출: `npm_config_cache=<임시폴더> npx -y kordoc <파일.hwp>` (기본 npm 캐시 권한 오류 회피).
- ffmpeg에는 `drawtext` 필터 없음(라벨 넣은 접촉 시트 불가) — `_orchestration/qa_claude/sheet.py`는 라벨 없이 9장씩 합친다.
- 검수 도구(`_orchestration/qa_claude/`):
  - `overlap.js <pw> <url> <out.json>` — 장마다 끝 단계 재생 후 보이는 영역 기준 글자↔미디어·글자↔글자·무대 밖·잘림 검사.
  - `walk.js <pw> <url> <dir>` + `python3 sheet.py <dir>` — 전 장 캡처·접촉 시트.
  - `few2.js <pw> '[0,16,30]' <dir>` — 지정 장(0부터) 끝 단계 캡처. `s03.js`/`s04.js`/`s07.js`/`s09.js <pw> <idx>` — 단계별 캡처.

---

## 8. 결정 이력 (요약)

| 시점 | 결정 |
|---|---|
| 11/01 밤 | 풍문고 덱 엔진 + Codex 멀티에이전트(sources·style·story → artist·builder·qa), 30분·5블록, 목적·목표·지향점 중심, 증거(문서·사진) 화면 노출 |
| 11/02 00~01시 | 강미선 9/21 성찰로 클라이맥스, 성과 프레임(목적 달성 매트릭스), 원고 Claude 직접 수정·윤문, Kling 오프닝 영상 |
| 11/02 01~02시 | 1차 배포(edupower.alluser.kr), 비공개 GitHub, 운영 시나리오 8/8 |
| 11/02 07시 | 사용자 지적 → 전면 개편: 한자·배점 제거, Pretendard, 장별 다른 모션(T1~T19), 겹침 0, 움직이는 배경, **종이 질감 테마**(alluser 계열), 종이 디오라마 이미지·영상 |
| 11/02 08시 | 첫 질문 교체, 입자 대비, 3·4·7·9·14·20·22·28·32·34장 연출 보정, 대본 PDF, 비밀번호 `/host` 변경·`/view` 공개화 |

---

## 9. 남은 일·알려진 한계

- [ ] **Codex YOLO 설정 원복** 여부 사용자 확인.
- [ ] 발표자 비밀번호가 대화에 노출됨 → 재사용 전 교체 권장(`printf '%s' '새값' | npx wrangler secret put HOST_PASSWORD` 후 `배포_비밀정보.txt` 갱신).
- [ ] `/view` 공개로 학생 사진·문서가 누구나 열람 가능 — 행사 후 비공개로 되돌릴지 결정(`live/src/index.ts`의 `/view` 무토큰 쿠키 발급 줄 제거 → 재배포).
- [ ] 14장 문서 카메라는 확대 배율이 낮아 글씨가 작다(`claude-docfocus.js`의 `s` 계산 `PW*0.88/rw` 상향 검토).
- [ ] 발표자 노트에 내부 출처 ID(KMS21 등)가 일부 남아 있을 수 있음(`notes_fragments.html`은 덱에서 미사용, 덱 노트는 `story_data` 기반) — 공유용이면 정리.
- [ ] `CONTRACT.md`·`BRIEF.md` 초반 절은 구버전 서술(Paperlogy·어두운 테마·한자 막 색)을 포함 — 최신 기준은 이 문서와 `REDESIGN_02.md`.
- [ ] 운영 브라우저 테스트(`test:ui`)를 `/view` 무토큰 정책에 맞게 기대값 수정.
- [ ] 덱 용량 약 72MB(영상 다수). Static Assets 파일당 25MiB 제한은 통과.
- [ ] 원고를 바꾸면: render → validate → build → (대본 PDF 재생성) → sync → deploy → commit 순서를 지킬 것.

---

## 10. 이어받는 에이전트를 위한 첫 명령

```sh
cd /Users/greenguyhh/Desktop/Codex_Work/261101_교육력제고_성과발표회
git pull && git log --oneline | head -5
python3 _orchestration/storyboard/validate_story.py >/dev/null; python3 -c "import json;print(json.load(open('_orchestration/storyboard/story_validation.json'))['상태'])"
python3 deck/build/build_deck.py
node _orchestration/serve.js deck 8810 &   # 브라우저로 http://127.0.0.1:8810/index.html
curl -s -o /dev/null -w '%{http_code}\n' https://edupower.alluser.kr/   # 200이면 운영 정상
```
