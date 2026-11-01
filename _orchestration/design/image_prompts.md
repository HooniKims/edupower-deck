# Phase 3 생성 이미지 기록

- 방식: 내장 image_gen. 개별 프롬프트 12회 호출, 12장 생성. CLI/API 대체 없음.
- 용도: 추상 개념·막 표지·시그니처 배경. 실제 수업·학생·문서·데이터 증빙을 대신하지 않는다.
- 공통 스타일: 짙은 남색 바탕, 가는 연결선과 데이터 점, 영화적 깊이. 起 남보라, 承 시안, 轉 연노랑, 結 앰버.
- 이미지에 글자·인물·학교 장면·수치·워터마크를 넣지 않았다.
- 검수: 12장 도구 반환 이미지를 각각 직접 확인. 글자·얼굴·가짜 문서 없음, 중앙/왼쪽 제목 여백 유지. PNG 청크 CRC 및 해상도 검증.
- 원본 생성 파일은 보존하고 작업 폴더로 복사했다. story_data.json 및 원본 자료 폴더 수정 없음.
- 덱 결합 시 생성 이미지 표기는 HTML에서 추가한다. 실제 문서와 겹치는 G03/G05/G06/G10/G11은 낮은 불투명도 사용 권장.

| ID | 장면 | 파일 | 크기 | 검수 |
|---|---|---|---|---|
| G01 | s01 G01 오프닝 추상 연결망 배경 | deck/assets/img/gen/G01.png | 1672×941 | 글자·인물 없음 / 여백 확인 |
| G02 | s02 G02 起 막 표지 | deck/assets/img/gen/G02.png | 1672×941 | 글자·인물 없음 / 여백 확인 |
| G03 | s06 G03 목적 개념 배경, 문서 뒤 저대비 | deck/assets/img/gen/G03.png | 1672×941 | 글자·인물 없음 / 여백 확인 |
| G04 | s08 G04 承 막 표지 | deck/assets/img/gen/G04.png | 1672×941 | 글자·인물 없음 / 여백 확인 |
| G05 | s11 G05 학년 간 연결 개념 배경 | deck/assets/img/gen/G05.png | 1672×941 | 글자·인물 없음 / 여백 확인 |
| G06 | s12 G06 목표 개념 배경 | deck/assets/img/gen/G06.png | 1672×941 | 글자·인물 없음 / 여백 확인 |
| G07 | s19 G07 轉 막 표지 | deck/assets/img/gen/G07.png | 1672×941 | 글자·인물 없음 / 여백 확인 |
| G08 | s24 G08 깨달음 추상 배경 | deck/assets/img/gen/G08.png | 1672×941 | 글자·인물 없음 / 여백 확인 |
| G09 | s29 G09 結 막 표지 | deck/assets/img/gen/G09.png | 1672×941 | 글자·인물 없음 / 여백 확인 |
| G10 | s30 G10 자료 묶음을 잇는 개념 배경 | deck/assets/img/gen/G10.png | 1672×941 | 글자·인물 없음 / 여백 확인 |
| G11 | s31 G11 일반화 개념 비주얼 | deck/assets/img/gen/G11.png | 1672×941 | 글자·인물 없음 / 여백 확인 |
| G12 | s36 G12 마지막 추상 연결망 배경 | deck/assets/img/gen/G12.png | 1672×941 | 글자·인물 없음 / 여백 확인 |

## G01 — G01 오프닝 추상 연결망 배경

Use case: stylized-concept. Create G01, a wide 16:9 cinematic abstract presentation opening background. Deep midnight navy atmosphere, elegant luminous cyan #9fe8ff and periwinkle #7c9bff data points connected by exquisitely thin threads forming an expansive dimensional network toward the upper-right. Quiet, dark negative space across center and lower-left for large Korean title overlay later. Premium restrained scientific visual, subtle volumetric haze, crisp luminous filaments, rich tonal depth, no busy grids. No text, letters, numbers, symbols, logos, watermark, people, faces, school, documents, charts, clouds or water droplets. Entirely metaphorical. Output landscape 16:9.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-766892db-1aa6-496a-8c0e-deaa550a7698.png
- 저장: deck/assets/img/gen/G01.png
- SHA-256: 45999ee2fa874029ff14aa6f5af40487971303caac7472cd375408d1537bffc6
- 크기: 1,849,295 bytes

## G02 — G02 起 막 표지

Use case: stylized-concept. G02 chapter opening background, 16:9 landscape. A single tiny periwinkle #7c9bff luminous data point at right of center begins three impossibly fine flowing filaments into midnight navy darkness. Vast uncluttered negative space at center and left for chapter typography. Abstract cinematic macro light sculpture, premium scientific atmosphere, faint cyan edge glow, subtle depth and grain, minimal restrained elegance. No text or Chinese characters, no letters, numbers, labels, logos, watermark, people, schools, documents, charts, clouds or water drops. Conceptual metaphor only.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-835aeced-b3ee-49ce-bef1-d1dec0e61ab3.png
- 저장: deck/assets/img/gen/G02.png
- SHA-256: 908cb07ee09ad5c57dff22fba223ef581b3fc264038112fd27140462d42f8179
- 크기: 1,628,368 bytes

## G03 — G03 목적 개념 배경, 문서 뒤 저대비

Use case: stylized-concept. G03 purpose concept background, widescreen 16:9. Low contrast midnight navy cinematic abstract field, two delicate independent bundles of periwinkle #7c9bff and pale cyan light threads bending toward one shared distant point on the far right, a metaphor for two educational purposes converging. Center and left 70 percent nearly empty dark navy for a real document overlay. Fine luminous material, quiet depth, soft haze, subtle not decorative spectacle. No text, glyphs, logos, watermark, people, school, documents, fake graphs, clouds or droplets.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-3e5af13a-fb0a-4bf7-9e40-4eaadf4b10ab.png
- 저장: deck/assets/img/gen/G03.png
- SHA-256: 4f107f5219035441821d20d5d34d78ed2da37d2ac3c4981391669c91ddc39f45
- 크기: 1,657,887 bytes

## G04 — G04 承 막 표지

Use case: stylized-concept. G04 chapter two background, 16:9 landscape. One luminous cyan #33e1d0 point branching into two graceful strands of discrete tiny nodes and hair-thin light paths on the far right of a deep midnight navy space. Sleek abstract cinematic scientific light sculpture with subtle depth, calm precise rhythm, a metaphor for exploring data together. Left two thirds and central area dark clean negative space for huge chapter type. Fine atmospheric cyan edge light. No text, glyphs, labels, axes, numbers, logos, watermark, people, school, real objects, clouds, water droplets.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-64e36e42-eb3b-43c6-8815-851789b793f9.png
- 저장: deck/assets/img/gen/G04.png
- SHA-256: c763c0b4e7f6563b5a1ab03bedfb08f4cc9611d1ab6c3a8bab8bde5cdfbb51d1
- 크기: 1,545,720 bytes

## G05 — G05 학년 간 연결 개념 배경

Use case: stylized-concept. G05 cross-grade connection conceptual background, widescreen 16:9. Two distinct delicate streams of luminous nodes, one pale cyan and one teal #33e1d0, flow at two different heights and are joined by a few fine elegant bridging threads on the right half. Deep midnight navy spacious cinematic background, sophisticated abstract light sculpture, dimensional but low-contrast, tiny precise points, no solid giant objects. Left half and central lower area remain dark calm negative space for real lesson-plan overlay. Clearly conceptual not evidence. No text, glyphs, numbers, logos, watermark, people, classroom, photographs, fake charts, clouds, water drops.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-892b6706-8c96-4f3a-a3fd-71b747ad30b7.png
- 저장: deck/assets/img/gen/G05.png
- SHA-256: 319122cf9fd4d539fc3a7edecd9e21d894a1aeb2ab794a5534d150009d7fdb3a
- 크기: 1,707,988 bytes

## G06 — G06 목표 개념 배경

Use case: stylized-concept. G06 educational goals concept background, 16:9 landscape. Deep midnight navy, a small constellation of luminous cyan #33e1d0 points arranged along three elegant routes, each route passing through a few precise nodes toward the same distant open horizon on the far right. Abstract cinematic scientific visualization with fine threads, restrained volumetric light and layered depth, not a chart or literal diagram. Dark negative space over left and middle 65 percent to place a real report over it later. No typography, labels, symbols, numbers, axes, logos, watermark, people, school, documents, clouds, drops.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-00b220aa-abf6-458c-8124-af25d7498b59.png
- 저장: deck/assets/img/gen/G06.png
- SHA-256: 360edf3bc815d6a5dbc04caed2ddb149e2c88c3c661ce74279fc0124dc6c8226
- 크기: 1,657,800 bytes

## G07 — G07 轉 막 표지

Use case: stylized-concept. G07 third chapter background, cinematic 16:9 landscape. Deep midnight navy abstract space, elegant fine data threads crossing at a small crystal-clear luminous node near the right edge. Restrained electric pale yellow #f4ff6a accent at the point, white-cyan peripheral threads, precise sharp detail, a metaphor for checking connections. A few bright nodes not a busy web. Left two-thirds almost empty dark negative space for enormous chapter lettering added later. Sophisticated scientific light sculpture, gentle depth, no central flare. No text, glyphs, symbols, numbers, logos, watermark, people, schools, documents, charts, clouds, water droplets.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-b535375a-e820-4fc3-bd7c-572d39d7162b.png
- 저장: deck/assets/img/gen/G07.png
- SHA-256: 264780d3b2ab82234289b8042d875c8d44c190c496d7f03ea83806be9c1f9b7c
- 크기: 1,774,626 bytes

## G08 — G08 깨달음 추상 배경

Use case: stylized-concept. G08 insight scene abstract background, wide 16:9. A few softly out of focus pale cyan disconnected data lights on the outer edges become a sharply resolved elegant interlinked filament structure in the upper-right, with a tiny pale yellow #f4ff6a glow at one precise connection. Deep midnight navy, cinematic scientific atmosphere, very low contrast center and lower half kept almost black for large quotation overlay. Poetic restrained sense of clarity, high-end light sculpture, not explosive. No words, letters, numbers, symbols, logo, watermark, people, schools, fake data graphs, papers, clouds or water droplets.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-77af557c-f58d-487f-a417-ba5d445b7cec.png
- 저장: deck/assets/img/gen/G08.png
- SHA-256: b4ad1a659b2bbc4171bf737b5a23d324a2ba581da093c3626220b04be23a9551
- 크기: 1,561,301 bytes

## G09 — G09 結 막 표지

Use case: stylized-concept. G09 final chapter background, wide 16:9. Deep midnight navy abstract space with a graceful sparse constellation of warm amber #ffb35c data points and very fine connecting threads drifting toward a far-right low horizon. A faint residual cyan thread links into amber, metaphor for carrying the inquiry forward. Cinematic premium depth, restrained quiet warm edge glow. Large dark clean negative space across left and center for big chapter typography, no bright center. No words, Chinese characters, labels, numbers, logos, watermark, people, buildings, classrooms, papers, fake charts, clouds, droplets.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-5b949a93-fc49-498b-9959-62e922b35de8.png
- 저장: deck/assets/img/gen/G09.png
- SHA-256: c97b16dc2769807480513dd90987521f83bf912b156a7cc1250a47d2498e9c53
- 크기: 1,654,504 bytes

## G10 — G10 자료 묶음을 잇는 개념 배경

Use case: stylized-concept. G10 reusable resource package concept background. 16:9 landscape, deep midnight navy cinematic space. A small elegant cluster of six translucent abstract glass planes with absolutely blank surfaces, linked at their corners by extremely fine warm amber #ffb35c and faint cyan filaments, positioned on far right. Metaphor for a connected set of teaching resources, no actual pages or fake content. Left and center 65 percent very dark uncluttered negative space for overlay of real resource thumbnails. High-end refined luminous material, subtle depth, very restrained background contrast. No text, glyphs, numbers, diagrams, logos, watermark, people, photographs, school, clouds, water drops.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-5c3455a5-743d-4ef7-9dd9-fc510fe34207.png
- 저장: deck/assets/img/gen/G10.png
- SHA-256: e59a0babc62f90051fb3a48d61d99de4cd1e3545f0fa99a3398c8c17a29e11e0
- 크기: 1,585,631 bytes

## G11 — G11 일반화 개념 비주얼

Use case: stylized-concept. G11 generalization concept background for a presentation evidence matrix, 16:9 landscape. Restrained deep midnight navy abstract scene, a small network on the far right repeats its elegant arrangement of points and thin threads into two distant smaller constellations, connected by subtle warm amber #ffb35c arcs and faint cyan points. Pure metaphor for sharing a reusable method, not actual observed results. Low contrast fine cinematic depth, dark empty left and center 75 percent so matrix text stays clearly readable. No text, glyphs, checkmarks, numbers, charts, symbols, logos, watermark, people, school, documents, map outlines, clouds, droplets.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-2cb5d0ef-1969-49ce-9274-526df713b68e.png
- 저장: deck/assets/img/gen/G11.png
- SHA-256: 8a523a242bf9b7899182f46ddfddf4be25023a2f7196fc814e3f7781fa5d251b
- 크기: 1,543,750 bytes

## G12 — G12 마지막 추상 연결망 배경

Use case: stylized-concept. G12 final presentation background, cinematic landscape 16:9. Deep midnight navy with an elegant arc of tiny connected luminous data points along the bottom and right edges, beginning pale cyan #9fe8ff and periwinkle then gently becoming warm amber #ffb35c toward the distant right edge. A quiet continuous connection, gentle visual resolution, premium abstract scientific light sculpture, delicate thread detail, subtle depth, calm restrained luminous atmosphere. Broad center and upper-left almost empty dark space for final large Korean words added later. No actual typography, letters, glyphs, numbers, logos, watermarks, people, faces, school scenes, documents, chart axes, globes, clouds or water drops.

- 생성 원본: /Users/greenguyhh/.codex/generated_images/01a197e9-56a8-7d23-8370-63c86ddb0cf3/exec-347f5f81-4c1d-44ed-b11a-192fb0ab03d3.png
- 저장: deck/assets/img/gen/G12.png
- SHA-256: 8cc0e4afb9133242e87caec9aed7fbdd1fb0221e4056ee44921d5c9b1b96b1a9
- 크기: 1,913,792 bytes
