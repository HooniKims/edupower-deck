# 모션 구현 기록

실행 코드는 풍문고 `deck.js`·`scenes.js` 기반이며 일반 장면은 `scenes-research.js`, 시그니처는 감독의 원본 복사본이다. 아래는 코드와 DOM 연결을 확인한 목록이다. 브라우저 재생·60fps·전 단계 시각 검수는 감독 Claude가 수행한다.

| 용어 | 실제 구현 | 대표 장 |
|---|---|---|
| Fade | opacity/autoAlpha 진입·단계 교체 | s12, s17, s26 |
| Slide | y 이동과 단계 카드 이동 | s04, s09, s15 |
| Scale | 제목 크기·문서 확대 | s03, s09, s27 |
| Easing | power3.out, power2.inOut 등 시간 보간 | s18 및 일반 장면 |
| Spring | elastic.out(1,.65) 제목 진입 | s07 |
| Bounce | 동일 공유 점의 bounce.out 탄성 복귀 | s08 |
| Duration·Delay | 요소별 duration·timeline 위치·stagger | s03, s10, s17 |
| Loop | 오프닝 배경 영상 loop·시그니처 입자 | s01 |
| Typewriter | 글자별 opacity 순차 표시 | s14, s27 |
| Text Scramble | 원문을 점으로 치환한 뒤 순차 복원 | s15 |
| Split Text | 글자 span의 y·rotationX·stagger | s06, s11 및 시그니처 |
| Count-up | JSON 심사 배점·순서 숫자, CSV 행수 숫자 보간 | s05, s18, s21 |
| Line Drawing | SVG strokeDashoffset, 문서 하이라이트 scaleX | s04, s18, s31 |
| Morphing | 8꼭짓점 원형→사각형 points 보간, 시그니처 입자 글자 | s31, s01 |
| Marquee | 복제 텍스트 트랙 -50% 평행 이동 반복 | s22 |
| Motion Path | SVG 경로 길이의 getPointAtLength 좌표를 따라 점 이동, 경로 장면의 직선 이동 | s11, s16, s34, s35; s04, s15 |
| Page Transition | 시그니처 막 표지 패널 wipe | s02, s08, s19, s29 |
| Shared Element Transition | stage에 남는 동일 점의 막별 좌표·색 이동 | 장 이동 공통(s02, s07, s08, s19, s28, s29) |
| 3D Tilt | 카드 rotationX/Y 진입 및 포인터에 따른 회전 | s10, s23, s32 |
| Confetti | 감독 시그니처 마지막 장의 절제된 축포 | s36 |

사진에는 마스크 리빌·Ken Burns를 추가했다. 24용어 중 Pin·Scrollytelling, Horizontal Scroll, Magnetic Button, Custom Cursor는 구현 대상으로 선언하지 않는다. `motions`는 JSON에서 data-motions로 보존하며, 장별로 사용하는 동작은 위 공통 엔진과 해당 장면에서 조합한다. 축소 모션 설정에서는 각 단계 최종 상태를 표시하고 반복·틸트·축포를 끈다.

윤문 스킬 humanize-korean → humanizer → stop-slop을 구현 설명과 README에 적용했다. 원고는 감독이 편집하므로 `story_data.json`의 화면 문구·원문 인용·paras를 윤문하거나 덮어쓰지 않았다. 추가한 UI 설명은 파일/단계/출처 기능을 직접 가리키는 표현으로 제한했다.

## 피드백01 반영 후 연결

일반 장면은 썸네일·큐 라벨 구조를 없앴다. `scenes-research.js` 현재 연결은 다음과 같다.

- 문서 장면: 높이 864px 문서 카메라, 1→2.2 확대·본문 패닝, 실제 크롭 기준 추정 구간 하이라이트, 64px 보호 인용/화면 해설 글자 분할. s14·s27은 한 글자씩 드러난다.
- s04: 다섯 사업 노드·세 팀 활동 분기, SVG 경로를 따라 점 이동.
- s10: 실제 설계 카드 세 장의 부채꼴 3D 배치, 단계별 중심 카드 전이·강조·포인터 틸트.
- s15: 실제 수정 전후 자료, 곡선 연결, 해설판 제목 확대·스크램블.
- s20: 포스터 확대와 실제 날짜·대상·장소 키네틱 타이포.
- s21: 실제 큐시트 다섯 행 크롭과 가로 타임라인 이동(Horizontal Scroll).
- s22: CSV 원문 수치의 전후 HTML 표, 4월 59→3월 59 강조, 화살표 경로의 곡선 형태 보간(Morphing), 정정 기록 Marquee.
- s23: 실험/지역 원자료 이미지와 사실 카드의 이동·정렬.
- s17·s13: 얼굴 없는 실제 사진, 래퍼 마스크·Ken Burns. 최종 마스크는 inset(0 0 0 0), 본체 opacity 1. s17 검정 JPEG는 감독이 정상 원본으로 재변환했다.
- s31: 처음부터 보이는 다섯 행, 근거 칩 누적과 SVG 체크 선 그리기, 마지막 체크 동시 강조. 빈 사각 장식은 제거했다.
- 일반 장 공통: 낮은 불투명도 막별 생성 배경, 느린 Ken Burns·포인터 패럴랙스, 120~200px 키, 실제 수치 Count-up(s05·s18 등), Fade·Slide·Scale·Easing·Duration/Delay.
- 시그니처 모션과 엔진의 공유 점·Bounce는 감독 수정본 및 기존 엔진을 유지한다. 현재도 16개 이상 기법이 코드에 연결되어 있으나, 실제 시각 재생 품질은 감독 재캡처로 검수해야 한다.
