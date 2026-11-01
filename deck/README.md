# 학교교육력 제고 성과발표회 덱

`python3 deck/build/build_deck.py`로 다시 생성한다. 원본 자료와 `story_data.json`은 빌더가 수정하지 않는다.

- 입력: `_orchestration/storyboard/story_data.json`
- 일반 장 화면: `slides[].screen`, `sub`, `protected_quotes`, `matrix_rows`. `cues`와 `steps[].action`은 발표자용이므로 화면에 출력하지 않는다.
- 시그니처 화면: `signature[slide.id].fields`와 `attrs`가 우선한다. `screen`을 고쳤을 때 시그니처도 바꾸려면 해당 `fields`를 함께 수정한다. `<br>`와 `<em>`만 마크업으로 허용한다.
- 노트: 해당 장의 `paras`를 순서대로 그대로 넣고 출처를 덧붙인다. 화면과 노트의 원고는 모두 JSON에서 읽는다.
- 이미지: `image`의 G01~G12를 `assets/img/gen/Gxx.png`에 연결한다.
- 문서: `cuts`의 DOC 번호를 `assets/docs/`에 연결한다. 없는 컷은 위조하지 않고 생략한다.
- 센서 그래프: `_orchestration/research/sensor_data.json`의 1모둠 두 조건 모든 측정값을 사용한다. 시간 축은 각 CSV 경과시간이며, 내부 날짜를 캡션에 표시한다. 측정점 수 Count-up은 원본 행수다.
- 생성 결과: `index.html`, `css/fonts.css`, `build/build_manifest.json`. manifest는 입력 SHA-256, 장/단계/이미지 목록을 기록한다.

`deck/start.command`는 풍문고 시작 스크립트를 복사한 뒤 Range 지원 Node 서버로 변경했다. 프로젝트 루트에서 직접 실행하려면 `node _orchestration/serve.js deck 8766`을 사용한다. →/Space 다음 단계, ← 이전 단계, N 노트, F 전체화면, 숫자+Enter 장 이동, H HUD 숨기기, `?print` 인쇄 모드.

시그니처 JS/CSS는 `_orchestration/claude_signature/`의 파일을 그대로 복사했다. 수정은 감독의 원본 파일에서 진행한 뒤 다시 복사한다. 빌더는 이 두 파일을 편집하지 않는다.

원본 실험 영상은 카탈로그에 얼굴 검수가 끝나지 않은 것으로 기록되어 있어 삽입하지 않았다. 실제 사진은 얼굴 없는 우선 후보 P06/P09/P10/P20/P21만 리사이즈 복사했다. 오프닝 생성 영상은 기존 완성본을 사용한다.

브라우저 시각 검수는 감독 Claude가 담당한다. 이 빌드의 정적 검증만으로 글자 겹침·재생 성능·전체 단계 렌더링 완료를 보증하지 않는다.

피드백01 보완 데이터는 `_orchestration/research/feedback01_assets.json`(실제 문서·CSV 발췌), `feedback01_doc_focus.json`(문서의 추정 확대 구간), `deck/build/verified_content.json`(B1·C7 등에서 대조한 표시용 사실)을 읽는다. 추정 확대 구간은 원문 문장에 대한 정밀 좌표 보증이 아니며 인용문은 보호 인용을 그대로 쓴다. 원고 변경은 기존 story_data.json에서 계속 관리한다. 감독이 수정한 시그니처 해시는 feedback01_signature_before.json을 기준으로 보존한다.
