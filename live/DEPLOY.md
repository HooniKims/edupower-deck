# edupower-deck 인계 안내

이 프로젝트는 로컬 구현·검증용이다. 실제 Cloudflare 로그인, 운영 secret 등록, 배포, 도메인 연결과 비공개 GitHub push는 Claude가 수행한다. Codex는 실행하지 않았다.

## 구성

- Worker `edupower-deck`, Static Assets `public/`, SQLite Durable Object `DeckRoom`.
- `edupower.alluser.kr` 하나만 custom domain으로 지정했다. `workers_dev: false`, `preview_urls: false`다.
- `alluser.kr` 루트, 와일드카드, 기존 `agent` 레코드는 변경하지 않는다.
- `/host`: 비밀번호 로그인, 12시간 HttpOnly 세션, 방 생성/새로고침 복구, 장·단계 이동, 노트, 다음 장, 경과 타이머, 입장/열람 링크 복사와 QR.
- `/`: 6자리 코드로 12시간 방에 입장, WebSocket으로 따라가기, 혼자 보기, 자동 재연결과 최신 상태 복구. 청중 세션은 방에 귀속된다.
- `/view?k=…`: VIEW_TOKEN 확인 후 HttpOnly 열람 쿠키를 발급하고 `/view`로 이동한다. 주소창 토큰 제거, no-referrer, no-store를 적용했다. 링크 자체는 운영자가 보관해야 한다. 열람 쿠키가 12시간 뒤 만료되면 원래 링크로 다시 연다.
- 모든 덱 자산은 `run_worker_first: true`로 인증한다. 공개 허용 목록은 입장/로그인 HTML 셸, 앱 CSS/JS, 로컬 QR 번들뿐이다. 인증 없는 이미지·동영상·폰트·HTML·브리지는 403이다. 인증된 열람자가 자산을 저장하는 행위까지 막는 DRM은 아니다.
- `src/auth.ts`: 역할·만료·방을 포함한 HMAC 세션. HOST_PASSWORD 교체는 기존 발표자·청중 HTTP 세션을, VIEW_TOKEN 교체는 열람 HTTP 세션을 무효화한다. 이미 연결된 소켓은 발급 당시 만료 시간까지 유효하므로 긴급 폐기 때는 연결도 종료해야 한다.

## 로컬 재현

Node.js 22 이상을 사용한다.

```sh
cd live
npm ci
# 사용자 npm 캐시 권한 오류가 있으면 npm ci --cache /tmp/edupower-npm-cache
cp .dev.vars.example .dev.vars
chmod 600 .dev.vars
```

`.dev.vars`에 서로 다른 무작위 값으로 HOST_PASSWORD(8~256자), SESSION_SECRET(32자 이상 무작위, 세션 서명용), VIEW_TOKEN(32자 이상)을 넣는다. 테스트 스크립트가 읽을 수 있도록 `KEY="value"` 형식으로 작성한다. 현재 작업 환경에는 임의로 생성한 로컬 전용 값이 이미 들어 있다. 이를 운영 값으로 재사용하지 않는다. `.dev.vars`, `.env*`, `node_modules/`, `.wrangler/`, 테스트 캡처는 gitignore 대상이다.

```sh
npm run sync-deck
npm run typecheck
npm run dev -- --ip 127.0.0.1 --port 8787 --log-level error
```

별도 터미널에서:

```sh
npm test
npx playwright install chromium
npm run test:ui
```

테스트는 `.dev.vars`를 읽되 비밀값을 출력하지 않는다. `test-results/host.png`에서는 열람 URL과 QR을 가린다. 개발 서버 요청 로그에도 bearer URL을 남기지 않도록 위의 `--log-level error`를 사용한다. UI 테스트는 발표자 1·청중 2의 독립 브라우저 컨텍스트를 연다.

## 덱 팀과 연결

`npm run sync-deck`는 프로젝트 루트 `deck/`을 읽어 `live/public/deck/`에 복사한다. 원본은 수정하지 않는다. 빌드 스크립트·시작 명령은 복사에서 제외하며, 25MiB 초과 파일이나 심볼릭 링크가 있으면 기존 복사본을 바꾸기 전에 중단한다. 현재 복사본은 크기 제한을 통과했다. 최종 덱이 갱신되면 **반드시 다시 sync-deck 후 테스트**한다. 큰 영상이 추가되면 `live/` 쪽 배포용 복사본에서 압축 변환한 후 크기를 검사한다.

Worker가 덱 HTML 응답에 `/bridge.js`를 주입한다. 원본과 배포 복사본의 엔진 코드는 동일하다. 브리지는 `Deck.state()`를 60ms 간격으로 확인해 엔진 내부 키보드·클릭으로 발생한 이동도 잡는다. 받은 위치는 `Deck.go(index, step)`에 전달한다. postMessage는 origin과 source 창을 함께 확인한다. 수신 위치 적용은 다시 송신하지 않아 순환 전파를 방지한다. 따라가기와 미리보기는 입력을 잠근다. 동기화 범위는 장·단계이며 동영상 재생 시각이나 개별 애니메이션 프레임은 동기화하지 않는다.

QR은 npm `qrcode`를 esbuild로 `public/vendor/qrcode.js`에 번들한다. 외부 CDN 요청은 없다. `npm run build`는 Wrangler가 dev/deploy 전에 실행한다. 생성 번들과 덱 복사본은 저장소에서 제외하므로 깨끗한 checkout에서도 sync/build가 필요하다.

## Claude의 운영 절차 — 이 문서에서는 실행하지 않음

1. 최종 덱 검수를 마치고 `npm ci`, `npm run sync-deck`, `npm run typecheck`, 위 로컬 테스트를 실행한다.
2. `wrangler.jsonc`의 이름 `edupower-deck`와 도메인 `edupower.alluser.kr`을 확인한다.
3. Claude가 `npx wrangler login`을 수행한다.
4. Claude가 `npx wrangler secret put HOST_PASSWORD`, `npx wrangler secret put VIEW_TOKEN`으로 별도 운영 비밀값을 등록한다. 아직 Worker가 없다는 확인이 나오면 생성 이름이 `edupower-deck`인지 확인한다. 비밀값은 설정 JSON이나 공개 자산에 쓰지 않는다.
5. Claude가 `npx wrangler deploy`를 수행한다. 이때 공개 자산·DO 바인딩·v1 마이그레이션을 적용한다. 루트·와일드카드·agent DNS는 건드리지 않는다.
6. 운영 HTTPS에서 비인증 자산 403, 잘못된 토큰 403, 발표자/청중 두 기기의 장·단계 동기화, 재연결, 로컬 QR, Secure/HttpOnly 쿠키를 재확인한다. 학교 네트워크의 WSS 연결은 실제 현장에서 확인한다.
7. GitHub 저장소 `HooniKims/edupower-deck`는 **private**로 만든다. `.dev.vars`와 테스트 캡처가 제외됐는지 확인한 뒤 Claude가 push한다. 앱 소스를 저장소 루트로 옮기면 `sync-deck.sh`가 기대하는 `../deck/` 위치도 맞춰야 한다. 이 작업에서 저장소 생성·push는 하지 않았다.

공식 구현 근거: [Static Assets Worker 우선 실행](https://developers.cloudflare.com/workers/static-assets/binding/), [Durable Object WebSocket hibernation](https://developers.cloudflare.com/durable-objects/best-practices/websockets/).
