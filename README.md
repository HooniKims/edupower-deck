# 2026 학교교육력 제고 성과발표회 — 등촌중 연구 4팀

「AI 디지털 기반 글로벌 데이터 사이언스를 활용한 중3 융합 교육과정 모델 개발」 성과발표(30분, 36장) 모션그래픽 덱과 실시간 발표 앱입니다.

- 운영 주소: https://edupower.alluser.kr (청중 입장) · `/host` (발표자) · `/view` (상시 열람, 누구나)
- 발표자 비밀번호·열람 토큰은 저장소에 없습니다. Cloudflare Worker secret(`HOST_PASSWORD`, `VIEW_TOKEN`)으로만 관리합니다.

## 폴더

| 경로 | 내용 |
|---|---|
| `deck/` | 오프라인 덱(1920×1080, GSAP). `start.command`로 로컬 실행. `build/build_deck.py`가 원고 데이터에서 HTML을 생성 |
| `live/` | Cloudflare Worker + Durable Object 실시간 발표 앱. 배포 절차는 `live/DEPLOY.md` |
| `_orchestration/storyboard/story_data.json` | 원고·화면 문구·단계·출처의 단일 원천 |
| `_orchestration/script/발표대본.md`·`.html` | 발표 대본(장별 원고, [클릭] 큐, 시간, 예상 질의응답) |
| `_orchestration/claude_signature/` | 시그니처 장면(오프닝·막 전환·클라이맥스·엔딩) |
| `_orchestration/BRIEF.md`, `STATUS.md` | 작업지시서와 진행 기록 |

## 원고를 고친 뒤 다시 배포하기

```sh
python3 _orchestration/storyboard/render_story.py      # 대본·스토리보드 재생성
python3 _orchestration/storyboard/validate_story.py    # 시간·단계·인용 검증
python3 deck/build/build_deck.py                       # 덱 HTML 재생성
cd live && npm run sync-deck && npm run build && npx wrangler deploy
```

카카오톡 대화 원본, 사진·영상 원본 폴더는 저장소에 포함하지 않습니다(`.gitignore` 허용 목록 방식).
