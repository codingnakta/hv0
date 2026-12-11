// SCN_PRO_01 캐릭터: 한 칸씩 손으로 찍은 격자(소복소복과 같은 방식).
// 어린 주인공은 art/characters/protagonist_child.ts에서 확정한 24x24 도트를 그대로 쓰고, 옷만 잠옷으로 바꾼다.
// 하나는 같은 그림체(남색 외곽선, 2~3단 명암, 세로 2칸 눈)로 24x32에 찍는다. 키는 아이의 약 1.3배.
// 머리(0~15행)와 몸(16행~)을 따로 두고 자세마다 조합한다. 표정은 눈·입 칸만 바꾼다.
import { Canvas, hex } from '../../lib/paint.ts';
import { HV } from '../../palette.ts';
import { FRAMES as CHILD_SRC } from '../../characters/protagonist_child.ts';

type Grid = string[];
const r = HV.ramps;

export const LEGEND: Record<string, string> = {
  o: r.pants[0],                              // 외곽선 (확정 도트와 같은 남색)
  L: r.hair[4], H: r.hair[3], h: r.hair[2],   // 아이 머리카락
  S: r.skin[3], s: r.skin[2],                 // 피부
  e: r.eye[0],                                // 눈
  m: '#9a5550',                               // 입
  C: '#ede5d5', c: '#cfc4b0', p: '#6f9893',   // 잠옷 상의(아이보리), 그늘, 청록 단추
  N: '#a8c0be', n: '#84a4a1',                 // 잠옷 바지(연한 청록)
  J: '#6e4a36', K: '#4e3328', k: '#3a2620',   // 하나 머리카락(짙은 갈색)
  W: '#efe8d9', w: '#d7cebc',                 // 하나 상의(아이보리)
  B: '#cdb898', b: '#a8916f',                 // 하나 가디건(베이지)
  P: '#55555e', q: '#3e3e46',                 // 하나 바지(짙은 회색)
  F: '#dabbb1', f: '#b8968c',                 // 하나 슬리퍼
};

// ───────────────────────── 격자 도구 ─────────────────────────

/** base 위에 rows를 top행부터 덮는다. '.'은 아래를 그대로 둔다. */
function over(base: Grid, rows: Grid, top = 0): Grid {
  const g = [...base];
  rows.forEach((row, k) => {
    const old = g[top + k] ?? '.'.repeat(row.length);
    g[top + k] = [...row].map((ch, x) => (ch === '.' ? old[x] ?? '.' : ch)).join('');
  });
  return g;
}
/** 칸 몇 개를 바꾼다: [행, 열, 글자]. */
function set(base: Grid, cells: [number, number, string][]): Grid {
  const g = base.map((row) => [...row]);
  for (const [y, x, ch] of cells) g[y][x] = ch;
  return g.map((row) => row.join(''));
}
/** 행마다 글자 치환. */
function swap(base: Grid, map: Record<string, string>, from = 0, to = 99): Grid {
  return base.map((row, y) => (y < from || y > to ? row : [...row].map((ch) => map[ch] ?? ch).join('')));
}
/** 좌우 반전. 밝은 면/그늘 글자를 맞바꿔 빛이 늘 왼쪽 위에서 오게 한다. */
export function mirror(base: Grid, sw: Record<string, string> = {}): Grid {
  return base.map((row) => [...row].reverse().map((ch) => sw[ch] ?? ch).join(''));
}
const blank = (w: number, h: number): Grid => Array.from({ length: h }, () => '.'.repeat(w));

export function toCanvas(g: Grid): Canvas {
  const c = new Canvas(g[0].length, g.length);
  g.forEach((row, y) => [...row].forEach((ch, x) => { const v = LEGEND[ch]; if (v) c.put(x, y, hex(v)); }));
  return c;
}

// ───────────────────────── 어린 주인공 ─────────────────────────
export const CHILD_FRAME = { w: 24, h: 24 };

/** 확정 도트의 등굣길 옷을 잠옷으로: 책가방은 상의로, 반바지 아래 다리는 바지로, 신발은 맨발로. */
function pajamas(g: Grid): Grid {
  let o = swap(g, { Q: 'C', q: 'c' }, 16, 19);
  o = swap(o, { S: 'N', s: 'n' }, 20, 23);
  o = swap(o, { R: 'S', r: 's' }, 20, 23);
  return o;
}
// 확정 도트 앞모습의 가방끈 자리에 단추를 단다
const C_FRONT = CHILD_SRC.front.map((f) => set(pajamas(f), [[16, 9, 'C'], [16, 14, 'C'], [17, 9, 'C'], [17, 14, 'C'], [16, 12, 'p'], [18, 12, 'p']]));
// 뒷모습: 가방 자리를 상의로 다시 찍는다
const C_BACK = CHILD_SRC.back.map((f) => over(pajamas(f), [
  '.......oCCCCCCCCo.......',
  '......oCCCCCCCCCCo......',
  '......oSoCCCCCCoSo......',
  '.......oNNNNNNNNo.......',
], 16));
const C_LEFT = CHILD_SRC.left.map(pajamas);

type Eyes = 'open' | 'closed' | 'happy' | 'squint';
/** 앞모습 머리의 눈(11~12행, 9열과 14열)과 입(14행). */
function faceFront(g: Grid, eyes: Eyes, talk = false, dy = 0): Grid {
  const E = (y: number, x: number): [number, number, string] => [y + dy, x, 'e'];
  const S = (y: number, x: number): [number, number, string] => [y + dy, x, 'S'];
  let cells: [number, number, string][] = [];
  if (eyes === 'closed') cells = [S(11, 9), S(11, 14), E(12, 8), E(12, 9), E(12, 14), E(12, 15)];
  if (eyes === 'happy') cells = [S(12, 9), S(12, 14), E(12, 8), E(11, 9), E(12, 10), E(12, 13), E(11, 14), E(12, 15)];
  if (eyes === 'squint') cells = [S(11, 9), S(11, 14), E(11, 8), E(12, 9), E(11, 15), E(12, 14)];
  if (talk) cells.push([14 + dy, 11, 'm'], [14 + dy, 12, 'm']);
  return set(g, cells);
}
/** 옆모습(왼쪽을 봄) 머리의 눈(11~12행, 7열)과 입. */
function faceLeft(g: Grid, eyes: Eyes, talk = false): Grid {
  let cells: [number, number, string][] = [];
  if (eyes === 'closed') cells = [[11, 7, 'S'], [12, 6, 'e'], [12, 7, 'e']];
  if (eyes === 'happy') cells = [[11, 7, 'e'], [12, 7, 'S'], [12, 6, 'e'], [12, 8, 'e']];
  if (talk) cells.push([14, 7, 'm']);
  return set(g, cells);
}

// 침대에서 상체만 일으킨 자세: 앞모습 머리 + 짧은 몸통(아래는 이불이 덮는다)
const SIT_BODY: Grid = [
  '.......oCCCpCCCCo.......',
  '......oCCCCCCCCCco......',
  '......oSoCCCpCCCoSo.....',
  '......oooCCCCCCCooo.....',
];
const SIT_REACH: Grid = [ // 엄마 쪽(오른쪽)으로 새끼손가락을 내민다
  '.......oCCCpCCCCooooo...',
  '......oCCCCCCCCCCCCCSo..',
  '......oSoCCCpCCCcccSSo..',
  '......oooCCCCCCCoooooo..',
];
const SIT_SHIELD_ARM: [number, number, string][] = [ // 두 손으로 눈을 가린다 (머리 기준 행)
  ...[7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((x): [number, number, string] => [10, x, 'o']),
  [11, 7, 'o'], [11, 8, 'S'], [11, 9, 'S'], [11, 10, 'S'], [11, 11, 'o'], [11, 12, 'o'], [11, 13, 'S'], [11, 14, 'S'], [11, 15, 'S'], [11, 16, 'o'],
  [12, 7, 'o'], [12, 8, 's'], [12, 9, 'S'], [12, 10, 'S'], [12, 11, 'o'], [12, 12, 'o'], [12, 13, 'S'], [12, 14, 'S'], [12, 15, 's'], [12, 16, 'o'],
  [13, 8, 'o'], [13, 9, 'C'], [13, 10, 'o'], [13, 13, 'o'], [13, 14, 'C'], [13, 15, 'o'],
  [14, 8, 'o'], [14, 9, 'C'], [14, 10, 'o'], [14, 13, 'o'], [14, 14, 'C'], [14, 15, 'o'],
  [15, 8, 'o'], [15, 9, 'C'], [15, 10, 'c'], [15, 13, 'c'], [15, 14, 'C'], [15, 15, 'o'],
];
// 침대 가장자리에 걸터앉기(왼쪽을 봄, 반전하면 오른쪽): 허벅지는 앞으로, 정강이는 아래로
const EDGE_LEFT: Grid = [
  '........oCCCCcCco.......',
  '........oCCcCcCco.......',
  '.......oNNScCcCco.......',
  '......oNNNNNNNNoo.......',
  '......onNNNNNNNo........',
  '......oNNo.ooo..........',
  '.....oSSSo..............',
  '......ooo...............',
];

/** 머리만 (베개에 누운 자세). 확정 앞모습 머리를 그대로 쓰고 턱 아래는 이불이 덮는다. */
const HEAD_FRONT = C_FRONT[0].slice(0, 16);
const HEAD_LEFT = C_LEFT[0].slice(0, 16);

export function buildChild(): { frames: Canvas[]; names: string[] } {
  const out: [string, Grid][] = [];
  const add = (n: string, g: Grid) => out.push([n, g]);
  const right = (g: Grid) => mirror(g, { L: 'h', h: 'L' });
  // 서기·걷기 (확정 도트의 3프레임 걷기, 재생 순서 0,1,0,2)
  for (let i = 0; i < 3; i++) add(`front_${i}`, C_FRONT[i]);
  for (let i = 0; i < 3; i++) add(`back_${i}`, C_BACK[i]);
  for (let i = 0; i < 3; i++) add(`left_${i}`, C_LEFT[i]);
  for (let i = 0; i < 3; i++) add(`right_${i}`, right(C_LEFT[i]));
  add('front_blink', faceFront(C_FRONT[0], 'closed'));
  add('front_talk', faceFront(C_FRONT[0], 'open', true));
  add('front_happy', faceFront(C_FRONT[0], 'happy', true));
  add('left_talk', faceLeft(C_LEFT[0], 'open', true));
  add('right_talk', right(faceLeft(C_LEFT[0], 'open', true)));
  add('right_blink', right(faceLeft(C_LEFT[0], 'closed')));
  // 누운 자세: 베개 위의 머리
  const lie = (e: Eyes, t = false) => over(blank(24, 24), faceFront(HEAD_FRONT, e, t), 8);
  add('lie', lie('closed'));
  add('lie_talk', lie('closed', true));
  add('lie_open', lie('open'));
  add('lie_open_talk', lie('open', true));
  add('lie_happy', lie('happy'));
  add('lie_happy_talk', lie('happy', true));
  add('lie_squint', lie('squint'));
  add('lie_squint_talk', lie('squint', true));
  // 상체를 일으킨 자세
  const sitBase = over(over(blank(24, 24), HEAD_FRONT, 2), SIT_BODY, 18);
  const sit = (e: Eyes, t = false) => faceFront(sitBase, e, t, 2);
  add('sit', sit('open'));
  add('sit_talk', sit('open', true));
  add('sit_blink', sit('closed'));
  add('sit_happy', sit('happy'));
  add('sit_happy_talk', sit('happy', true));
  const reach = over(over(blank(24, 24), HEAD_FRONT, 2), SIT_REACH, 18);
  add('sit_reach', faceFront(reach, 'open', false, 2));
  add('sit_reach_talk', faceFront(reach, 'open', true, 2));
  add('sit_reach_happy', faceFront(reach, 'happy', true, 2));
  const shield = set(sitBase, SIT_SHIELD_ARM.map(([y, x, ch]) => [y + 2, x, ch] as [number, number, string]));
  add('sit_shield', shield);
  add('sit_shield_talk', set(shield, [[16, 11, 'm'], [16, 12, 'm']]));
  // 침대 가장자리에 걸터앉기 (오른쪽을 봄: 문 쪽)
  const edge = over(over(blank(24, 24), HEAD_LEFT, 0), EDGE_LEFT, 16);
  add('edge_left', edge);
  add('edge_right', right(edge));
  add('edge_right_talk', right(faceLeft(edge, 'open', true)));
  return { names: out.map(([n]) => n), frames: out.map(([, g]) => toCanvas(g)) };
}

// ───────────────────────── 하나 ─────────────────────────
export const HANA_FRAME = { w: 24, h: 32 };

const HANA_HEAD_FRONT: Grid = [
  '........................',
  '........oooooooo........',
  '......ooJJKKKKKKoo......',
  '.....oJJKKKKKKKKKKo.....',
  '....oJKKKKKKKKKKKKko....',
  '....oKKKKKKKKKKKKKko....',
  '....oKKKKKKKKKSSSKko....',
  '....oKKKKSSSSSSSSKko....',
  '....oKKSSSSSSSSSSSko....',
  '....oKKSSSSSSSSSSSko....',
  '....oKSSSeSSSSeSSSko....',
  '....oKSSSeSSSSeSSSko....',
  '....oKSSSSSSSSSSSKko....',
  '....oKkSSSSSSSSSSKko....',
  '....oKKooSSSSSSooKko....',
  '....oKKKKoossoKKKkko....',
];
const HANA_HEAD_LEFT: Grid = [
  '........................',
  '........oooooooo........',
  '......ooJJJKKKKKoo......',
  '.....oJJKKKKKKKKKKo.....',
  '....oJKKKJJKKKKKKKko....',
  '....oKKKKKKJJKKKKKko....',
  '....oSSKKKKKKKKKKKkko...',
  '....oSSSSKKKKJKKKKkko...',
  '....oSSSSSSKKKJKKKkko...',
  '....oSSSSSSKKKKJKKkko...',
  '....oSeSSSSKKKKKKKkko...',
  '....oSeSSSSKkKKKKKkko...',
  '....oSSSSSSKkKKKKKkko...',
  '....ooSSSSSKKKKKKKkko...',
  '.....ooSSSoKKKKKKKkko...',
  '.......oSoKKKKKKKkkko...',
];
const HANA_HEAD_BACK: Grid = [
  '........................',
  '........oooooooo........',
  '......ooJJKKKKKKoo......',
  '.....oJJKKKKKKKKKKo.....',
  '....oJKKKKKKKKKKKKko....',
  '....oKKKKKKKKKKKKKko....',
  '....oKKKKKKKKKKKKKko....',
  '....oKKKKKKKKKKKKKko....',
  '....oKKKKKKKKKKKKkko....',
  '....oKKKKKKKKKKKKkko....',
  '....oKKKKKKKKKKKKkko....',
  '....oKKKKKKKKKKKKkko....',
  '....oKkKKKKKKKKKKkko....',
  '....oKkKKKKKKKKKKkko....',
  '....oKKkKKKKKKKKkkko....',
  '....okKKkKKKKKKkKkko....',
];
// 앞모습 몸: 어깨까지 내려온 머리 끝, 아이보리 상의 위 베이지 가디건, 짙은 회색 바지, 슬리퍼
const HANA_BODY_FRONT: Grid[] = [[
  '....okKKBWWssWWBKkko....',
  '.....ooBBWWWWWWBBoo.....',
  '.....oBBBWWWWWWBBBo.....',
  '....oBBBBWWWWWWBBbBo....',
  '....oBoBBWWWWWWBBobo....',
  '....oBooBWWWWWWBoobo....',
  '....oSo.oBwwwwBbo.oSo...',
  '....oo..oBBBBBBbo..oo...',
  '.........oPPPPPPo.......',
  '.........oPPPoPPo.......',
  '.........oPPoqPPo.......',
  '.........oPPoqPPo.......',
  '........oFFFooFFFo......',
  '........oooo..oooo......',
  '........................',
  '........................',
]];
HANA_BODY_FRONT.push(over(HANA_BODY_FRONT[0], [
  '.........oPPPoPPo.......',
  '.........oPPoqPPo.......',
  '........oFFFooPPo.......',
  '........oooo.oFFFo......',
  '..............oooo......',
], 9), over(HANA_BODY_FRONT[0], [
  '.........oPPPoPPo.......',
  '.........oPPoqPPo.......',
  '.........oPPooFFFo......',
  '........oFFFo.oooo......',
  '........oooo............',
], 9));
// 옆모습 몸(왼쪽을 봄): 머리카락이 등 뒤로 어깨까지
const HANA_BODY_LEFT: Grid[] = [[
  '........oBWBBKKKKkko....',
  '.......oBWWBBBKKkko.....',
  '.......oBWWBBBBoo.......',
  '.......oBWWBBBBo........',
  '.......oBWWBbBBo........',
  '.......oBWWBbBBo........',
  '.......oBWWBSBBo........',
  '.......oBBBBoBbo........',
  '........oPPPPPo.........',
  '........oPPPPPo.........',
  '........oPPPPPo.........',
  '........oPPPPPo.........',
  '.......oFFFFPPo.........',
  '.......ooooooo..........',
  '........................',
  '........................',
]];
HANA_BODY_LEFT.push(over(HANA_BODY_LEFT[0], [
  '........oPPPPPo.........',
  '.......oPPPoqqo.........',
  '......oPPPo.oqqo........',
  '.....oFFFo..oFFo........',
  '.....oooo...oooo........',
], 9), over(HANA_BODY_LEFT[0], [
  '........oPPPPPo.........',
  '........oqqoPPPo........',
  '.......oqqo.oPPPo.......',
  '......oFFo..oFFFFo......',
  '......ooo...ooooo.......',
], 9));
const HANA_BODY_BACK: Grid[] = [[
  '....okKKkKKKKKKkKkko....',
  '.....ookKKKKKKKKkoo.....',
  '.....oBBBkKKKKkBBBo.....',
  '....oBBBBBBBBBBBBbBo....',
  '....oBoBBBBBBBBBBobo....',
  '....oBooBBBBBBBBoobo....',
  '....oSo.oBBBBBBbo.oSo...',
  '....oo..oBBBBBBbo..oo...',
  '.........oPPPPPPo.......',
  '.........oPPPoPPo.......',
  '.........oPPoqPPo.......',
  '.........oPPoqPPo.......',
  '........oFFFooFFFo......',
  '........oooo..oooo......',
  '........................',
  '........................',
]];
// 커튼을 양손으로 젖히는 뒷모습: 팔을 양옆으로 벌린다
const HANA_CURTAIN = (spread: number) => over(HANA_BODY_BACK[0], spread === 0 ? [
  '....okKKkKKKKKKkKkko....',
  '...ooookKKKKKKKKkoooo...',
  '..oSBBBBkKKKKkBBBBBSo...',
  '...oooBBBBBBBBBBbooo....',
  '.....oBBBBBBBBBBbo......',
  '.....oBBBBBBBBBBbo......',
  '.....ooBBBBBBBBbbo......',
] : [
  '....okKKkKKKKKKkKkko....',
  'oo.ooookKKKKKKKKkoooo.oo',
  'oSBBBBBBkKKKKkBBBBBBBBSo',
  'oooooBBBBBBBBBBbboooooo.',
  '.....oBBBBBBBBBBbo......',
  '.....oBBBBBBBBBBbo......',
  '.....ooBBBBBBBBbbo......',
], 0);

// 침대 가장자리에 앉아 왼쪽(아이 쪽)을 본다: 허벅지가 왼쪽으로, 정강이가 아래로
const HANA_SIT_LEFT: Grid = [
  '........oBWBBKKKKkko....',
  '.......oBWWBBBKKkko.....',
  '.......oBWWBBBBoo.......',
  '.......oBWWBBBBo........',
  '.......oBWWBbBBo........',
  '.......oBWWBSBBo........',
  '.....ooPPPPPoBbo........',
  '....oPPPPPPPPPBo........',
  '....oPPPPPPPPPo.........',
  '....oqPPoooooo..........',
  '....oqPPo...............',
  '...oFFFPo...............',
  '...oooooo...............',
];
/** 앉은 자세의 앞팔: 아이 머리 쓰다듬기, 손 내밀기. [행, 열, 글자] (머리 기준 0행) */
const ARM_PAT: [number, number, string][] = [ // 먼 쪽 팔: 머리 뒤로 지나가 손만 왼쪽 위로 나온다
  [9, 0, 'o'], [9, 1, 'o'], [9, 2, 'o'], [10, 0, 'o'], [10, 1, 'S'], [10, 2, 'S'], [10, 3, 'o'],
  [11, 0, 'o'], [11, 1, 'S'], [11, 2, 's'], [11, 3, 'B'], [11, 4, 'o'],
  [12, 1, 'o'], [12, 2, 'o'], [12, 3, 'B'], [12, 4, 'B'], [12, 5, 'o'],
  [13, 3, 'o'], [13, 4, 'B'], [13, 5, 'b'],
];
const ARM_REACH: [number, number, string][] = [
  [19, 1, 'o'], [19, 2, 'o'], [19, 3, 'o'], [19, 4, 'o'], [19, 5, 'o'], [19, 6, 'o'],
  [20, 0, 'o'], [20, 1, 'S'], [20, 2, 'B'], [20, 3, 'B'], [20, 4, 'B'], [20, 5, 'B'], [20, 6, 'B'], [20, 7, 'B'],
  [21, 1, 'o'], [21, 2, 'o'], [21, 3, 'o'], [21, 4, 'o'], [21, 5, 'o'], [21, 6, 'b'], [21, 7, 'B'],
];

function hanaFace(g: Grid, view: 'front' | 'left', eyes: Eyes, talk = false, dy = 0): Grid {
  const cols = view === 'front' ? [9, 14] : [6];
  const cells: [number, number, string][] = [];
  for (const x of cols) {
    if (eyes === 'closed') cells.push([10 + dy, x, 'S'], [11 + dy, x - 1, 'e'], [11 + dy, x, 'e']);
    if (eyes === 'happy') cells.push([10 + dy, x, 'e'], [11 + dy, x, 'S'], [11 + dy, x - 1, 'e'], [11 + dy, x + 1, 'e']);
  }
  if (talk) cells.push(view === 'front' ? [13 + dy, 11, 'm'] : [13 + dy, 6, 'm']);
  if (talk && view === 'front') cells.push([13 + dy, 12, 'm']);
  return set(g, cells);
}

export function buildHana(): { frames: Canvas[]; names: string[] } {
  const out: [string, Grid][] = [];
  const add = (n: string, g: Grid) => out.push([n, g]);
  const right = (g: Grid) => mirror(g, { J: 'k', k: 'J' });
  const full = (head: Grid, body: Grid) => over(over(blank(24, 32), head, 0), body, 16);
  for (let i = 0; i < 3; i++) add(`front_${i}`, full(HANA_HEAD_FRONT, HANA_BODY_FRONT[i]));
  for (let i = 0; i < 3; i++) add(`left_${i}`, full(HANA_HEAD_LEFT, HANA_BODY_LEFT[i]));
  for (let i = 0; i < 3; i++) add(`right_${i}`, right(full(HANA_HEAD_LEFT, HANA_BODY_LEFT[i])));
  add('back', full(HANA_HEAD_BACK, HANA_BODY_BACK[0]));
  add('curtain_0', full(HANA_HEAD_BACK, HANA_CURTAIN(0)));
  add('curtain_1', full(HANA_HEAD_BACK, HANA_CURTAIN(1)));
  const front = full(HANA_HEAD_FRONT, HANA_BODY_FRONT[0]);
  add('front_talk', hanaFace(front, 'front', 'open', true));
  add('front_blink', hanaFace(front, 'front', 'closed'));
  add('front_laugh', hanaFace(front, 'front', 'happy', true));
  const left = full(HANA_HEAD_LEFT, HANA_BODY_LEFT[0]);
  add('left_talk', hanaFace(left, 'left', 'open', true));
  add('right_talk', right(hanaFace(left, 'left', 'open', true)));
  // 침대 가장자리에 앉기 (왼쪽을 봄). 앉으면 3칸 내려간다
  const sit = over(over(blank(24, 32), HANA_HEAD_LEFT, 3), HANA_SIT_LEFT, 19);
  const sf = (e: Eyes, t = false, g = sit) => hanaFace(g, 'left', e, t, 3);
  add('sit', sf('open'));
  add('sit_talk', sf('open', true));
  add('sit_blink', sf('closed'));
  add('sit_laugh', sf('happy'));
  add('sit_laugh_talk', sf('happy', true));
  const pat = set(sit, ARM_PAT.filter(([y, x]) => sit[y + 3][x] === '.' || x < 4).map(([y, x, ch]) => [y + 3, x, ch] as [number, number, string]));
  add('pat', sf('happy', false, pat));
  add('pat_talk', sf('happy', true, pat));
  // 아이가 내민 손과 높이를 맞춘다 (어깨 높이로 곧게 뻗음)
  const reach = set(sit, ARM_REACH.map(([y, x, ch]) => [y, x, ch] as [number, number, string]));
  add('reach', sf('open', false, reach));
  add('reach_talk', sf('open', true, reach));
  add('reach_happy', sf('happy', true, reach));
  return { names: out.map(([n]) => n), frames: out.map(([, g]) => toCanvas(g)) };
}

/** 격자 크기 검사 (빌드 때 호출). */
export function checkGrids(): string[] {
  const bad: string[] = [];
  for (const [name, b] of [['child', buildChild()], ['hana', buildHana()]] as const) {
    const fr = name === 'child' ? CHILD_FRAME : HANA_FRAME;
    b.frames.forEach((f, i) => { if (f.w !== fr.w || f.h !== fr.h) bad.push(`${name}/${b.names[i]} ${f.w}x${f.h}`); });
  }
  return bad;
}
