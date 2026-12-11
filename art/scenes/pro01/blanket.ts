// 연한 청록 이불 (캐릭터보다 앞 레이어). 침대는 머리판을 벽에 대고 화면 쪽으로 놓여 있어
// 누운 아이는 베개 위에 얼굴만 보이고, 이불은 턱 밑에서 발치까지 덮는다. 상태마다 다시 그린다.
import { Canvas, hex, mix } from '../../lib/paint.ts';
import { FY, L, OL, T, W, H, addOutline } from './px.ts';

const b = L.furniture.bed;
const X0 = b.x, X1 = b.x + b.w - 1;
const TOP = FY - b.h;          // 매트리스 윗면 뒤쪽 y
const FRONT = TOP + b.depth;   // 매트리스 윗면 앞 모서리 y
const MID = X0 + b.w / 2;

type Opt = {
  from: number;          // 이불 윗단 y
  dome?: boolean;        // 머리까지 덮어 둥글게 솟음
  breath?: number;       // 숨쉬기 (몸 둔덕이 1칸 높아짐)
  hem?: boolean;         // 접힌 크림색 안감 윗단
  tuft?: boolean;        // 이불 밖으로 삐져나온 바보털
  heap?: boolean;        // 발치로 걷어 둔 이불
  lap?: boolean;         // 앉은 아이의 무릎 위
};

export function paintBlanket(o: Opt): Canvas {
  const c = new Canvas(W, H);
  const t = T.bedding;
  const drapeBot = FRONT + 6;
  const top = (x: number) => {
    if (o.dome) {
      // 머리 자리만 둥글게 솟고 양옆은 턱 높이
      const u = (x - MID) / 8.5;
      return Math.abs(u) < 1 ? o.from + Math.round(7 - 7 * Math.sqrt(1 - u * u)) : o.from + 9;
    }
    return o.from + (x === X0 || x === X1 ? 1 : 0);
  };
  const inside = (x: number, y: number) => x >= X0 - 1 && x <= X1 + 1 && y >= top(x) && y <= (o.heap ? drapeBot - 1 : drapeBot) - (x === X0 - 1 || x === X1 + 1 ? 2 : 0) && (x >= X0 || y >= FRONT - 6) && (x <= X1 || y >= FRONT - 6);
  for (let y = 0; y < H; y++) for (let x = X0 - 1; x <= X1 + 1; x++) {
    if (!inside(x, y)) continue;
    let col = t[1];
    if (y < FRONT) {
      // 윗면: 몸이 누운 가운데 둔덕이 밝다
      const ridge = o.dome ? x - MID < -2 && y < top(x) + 4 : Math.abs(x - MID) < 4 + (o.breath ?? 0);
      col = ridge ? t[2] : Math.abs(x - MID) > 9 || (o.dome && x - MID > 4 && y < o.from + 9) ? t[0] : t[1];
      if (o.lap && y > o.from + 3 && Math.abs(x - MID) < 3 && y < o.from + 12) col = t[2];
      // 누빔 점
      if ((x + y) % 6 === 0 && (x - y) % 4 === 0 && !ridge) col = mix(col, t[0], 0.6);
      if (y === FRONT - 1) col = t[0];
    } else {
      // 앞으로 늘어진 면: 세로 주름
      col = (x - X0) % 5 === 1 ? t[2] : (x - X0) % 5 === 3 ? t[0] : t[1];
      if (y === FRONT) col = t[2];
    }
    c.put(x, y, col);
  }
  if (o.hem) {
    for (let x = X0; x <= X1; x++) {
      const y0 = top(x);
      c.put(x, y0, T.cream[2]); c.put(x, y0 + 1, T.cream[1]); c.put(x, y0 + 2, t[0]);
    }
  }
  if (o.heap) {
    // 발치에 겹쳐 쌓인 주름
    for (let k = 0; k < 3; k++) for (let x = X0 + 1; x < X1; x++) c.put(x, o.from + 2 + k * 3, k % 2 ? t[0] : t[2]);
  }
  addOutline(c, OL);
  if (o.tuft) {
    // 바보털 (확정 디자인의 밝은 갈색 한 가닥)
    const ty = top(MID) - 1, tx = Math.round(MID);
    const ol = hex('#1b1f2a'), hh = hex('#c48a5a');
    for (const [dx, dy] of [[-1, 0], [1, 0], [-1, -1], [1, -1], [0, -2], [2, -2], [1, -3], [2, -3]]) c.put(tx + dx, ty + dy, ol);
    c.put(tx, ty, hh); c.put(tx, ty - 1, hh); c.put(tx + 1, ty - 2, hh);
  }
  return c;
}

/** 장면에 필요한 이불 상태들. 이름은 시나리오 데이터와 같다. */
export function buildBlankets(): { names: string[]; frames: Canvas[] } {
  const chin = TOP + 11; // 아이 턱 밑
  const s: [string, Opt][] = [
    ['cover', { from: chin, hem: true }],
    ['cover_1', { from: chin, hem: true, breath: 1 }],
    ['over_head', { from: TOP + 2, dome: true, tuft: true }],
    ['over_head_1', { from: TOP + 2, dome: true, tuft: true, breath: 1 }],
    ['peek', { from: chin - 2, hem: true }],
    ['peek_1', { from: chin - 2, hem: true, breath: 1 }],
    ['lap', { from: TOP + 16, hem: true, lap: true }],
    ['thrown', { from: FRONT - 8, heap: true }],
  ];
  return { names: s.map(([n]) => n), frames: s.map(([, o]) => paintBlanket(o)) };
}
