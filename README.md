# HUMAN VALUE

30일 동안 시민가치점수를 오르내리며 어머니 하나와 2069년 사고의 진실을 찾아가는 게임의 기획 문서와 상태 코드.

- [`docs/story-bible.md`](docs/story-bible.md): 세부 스토리 바이블 (세계관, 인물, 에피소드, 엔딩)
- [`docs/branch-map.md`](docs/branch-map.md): 분기 지도 (변수, 선택표, 진실·엔딩 열림 조건)
- [`src/branch-flags.js`](src/branch-flags.js): 상태와 플래그, 선택 효과, 엔딩 계산 (ES 모듈)

## 그래픽

도트 그래픽은 [pixel-kit](https://github.com/codingnakta/pixel-kit)으로 만든다. `tools/pixel-kit`에 submodule로 들어 있으니 처음 받을 때 `git submodule update --init`을 한 번 실행한다. Node 22.18 이상이 필요하다.

- `art/palette.ts`: HUMAN VALUE 팔레트 (초안)
- `art/characters/`: 손으로 한 칸씩 찍는 캐릭터(`fromGrid`). 정면, 2등신, 외곽선 한 색. 지금은 성인 주인공(`protagonist.ts`, 휠체어)과 8살 주인공(`protagonist_child.ts`, 프롤로그에서 걷기)이 있다
- `art/recipes/`: 3D 레시피로 만드는 물건(가구, 건물, 소품). 아직 비어 있다
- `npm run sprites`: `art/out/`에 스프라이트를 만든다. 캐릭터는 `art/out/characters/`와 낮/밤 모아 보기 `characters-sheet.png`, 물건은 PNG와 `manifest.json`, `sheet.png`
- `npm run sprites:check`: 픽셀 규칙(반투명 없음, 팔레트 밖 색 없음)을 검사한다
- `art/preview/`: 확인용으로 커밋해 두는 모아 보기 그림
