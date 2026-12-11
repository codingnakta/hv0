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
