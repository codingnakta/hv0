# HUMAN VALUE

30일 동안 시민가치점수를 오르내리며 어머니 하나와 2069년 사고의 진실을 찾아가는 게임의 기획 문서와 상태 코드.

- [`docs/story-bible.md`](docs/story-bible.md): 세부 스토리 바이블 (세계관, 인물, 에피소드, 엔딩)
- [`docs/branch-map.md`](docs/branch-map.md): 분기 지도 (변수, 선택표, 진실·엔딩 열림 조건)
- [`docs/scenario-master-plan.md`](docs/scenario-master-plan.md): 시나리오 마스터 플랜 v0.1 (검토용 초안, 프롤로그~DAY 30 장면 지도, 엔딩, 확인 필요 사항)
- [`docs/tech-stack.md`](docs/tech-stack.md): 기술 스택 및 개발 기준 v1.0 (Phaser 4, React, Zustand, Vite, Electron, SUIT Variable)
- [`src/branch-flags.js`](src/branch-flags.js): 상태와 플래그, 선택 효과, 엔딩 계산 (ES 모듈)

## 그래픽

도트 그래픽은 [pixel-kit](https://github.com/codingnakta/pixel-kit)으로 만든다. `tools/pixel-kit`에 submodule로 들어 있으니 처음 받을 때 `git submodule update --init`을 한 번 실행한다. Node 22.18 이상이 필요하다.

- `art/palette.ts`: 색을 모아 두는 팔레트. 필요하면 자유롭게 바꾸거나 늘린다
- `art/characters/`: 손으로 한 칸씩 찍는 캐릭터(`fromGrid`). 2등신, 외곽선 한 색, 한 프레임 24×24px. 방향 4개(앞, 왼쪽, 오른쪽, 뒤)이고 오른쪽은 왼쪽을 뒤집어 만든다
  - `protagonist.ts`: 25살 주인공, 휠체어. 2프레임(바퀴 밀기)
  - `protagonist_child.ts`: 8살 주인공, 프롤로그에서 걷는다. 3프레임(서기, 한 발, 다른 발)
- `art/recipes/`: 3D 레시피로 만드는 물건(가구, 건물, 소품). 아직 비어 있다
- `npm run sprites`: `art/out/`에 스프라이트를 만든다
  - 캐릭터(`art/out/characters/`): 시트 `<key>.png`(가로: 프레임, 세로: 방향), 설명 `<key>.json`(프레임 크기, 방향 순서, 재생 순서 `cycle`), 낮/밤 모아 보기 `<key>-sheet.png`, 움직임 미리 보기 `<key>-preview.html`
  - 물건: PNG와 `manifest.json`, 모아 보기 `sheet.png`
- `npm run sprites:check`: 픽셀 규칙(반투명 없음, 쓴 색이 팔레트 파일에 있음)을 검사한다
- `art/preview/`: 확인용으로 커밋해 두는 시트와 미리 보기

## 플레이 가능한 장면: SCN_PRO_01 「좋은 아침」

2069년 4월 12일 아침, 여덟 살 주인공의 방. 엄마(하나)가 깨우러 들어오고, 이름을 입력하고, 커튼을 열고, 아이가 침대에서 내려와 직접 걷기 시작할 때까지.

```bash
npm install
npm run dev        # 브라우저에서 http://localhost:5173
npm run electron   # 데스크톱 창 (빌드 후 Electron으로 실행, 완전 오프라인)
npm run typecheck
npm test
```

조작: 대사 넘기기 Space / Enter / Z / 클릭 (글자가 나오는 중이면 먼저 문장을 다 보여 준다). 이동 방향키 또는 WASD. Electron 창에서 F11은 전체 화면.

구조

- `src/data/scenes/SCN_PRO_01.json`: 장면 데이터 (대사, 연출 명령). 확정 대본 원문은 `tests/fixtures/SCN_PRO_01.script.txt`이고 테스트가 대사 86줄이 그대로인지 확인한다
- `src/data/rooms/apartment_room.json`: 방 배치, 걸을 수 있는 범위, 무대 좌표
- `src/scenario/`: 장면과 상관없는 시나리오 실행기 (`runner.ts`)와 명령 형식 (`types.ts`)
- `src/game/PrologueScene.ts`: Phaser 무대. 레이어(창밖, 벽·바닥, 가구, 사물, 캐릭터, 이불, 빛, UI), 걷기, 카메라, 빛 전환
- `src/ui/`: React 화면 (대화창, 이름 입력, 날짜, 목표)
- `src/state/store.ts`: Zustand 상태. 프롤로그 걷기는 `branch.flags.can_walk`를 바꾸지 않는다
- `electron/main.ts`: 데스크톱 진입점 (Node 권한 없는 렌더러, 외부 요청 차단)
- `public/fonts/`: SUIT Variable과 라이선스(OFL)

장면 그래픽은 240×135 원본을 8배로 키워 1920×1080으로 그린다. `npm run art`가 `art/scenes/pro01/`의 코드로 `public/assets/pro01/`를 다시 만들고, `npm run art:preview`는 확인용 장면 그림도 `art/out/pro01/`에 남긴다 (개발 서버가 켜져 있으면 다시 켜야 새 파일을 읽는다).
