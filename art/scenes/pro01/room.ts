// 2069년 4월, 주인공의 방. 소복소복 그림체: 240x135 원본, 진갈색 1칸 외곽선, 평면 2~3단 명암.
// 레이어: 바깥(창밖) → 방 뒤판(벽·바닥·창틀·문틀·복도·벽 장식) → 문짝 → 커튼 → 가구·소품 → 캐릭터 → 이불 → 빛.
import { Canvas, type C, hash, hex, mix } from '../../lib/paint.ts';
import { FY, H, L, OL, T, type Tone, W, addOutline, boxShape, floorShadow, obj, text } from './px.ts';

const F = L.furniture;
const win = L.window, door = L.door, cur = L.curtain;

// ───────────────────────── 벽과 바닥 ─────────────────────────
export function paintBack(): Canvas {
  const c = new Canvas(W, H);
  // 벽지: 아주 옅은 세로 줄무늬
  for (let y = 0; y < FY; y++) for (let x = 0; x < W; x++) {
    let col = T.wall[1];
    if (x % 8 === 0) col = mix(T.wall[1], T.wall[0], 0.35);
    if (x % 8 === 4 && hash(x, y >> 2) > 0.5) col = mix(T.wall[1], T.wall[2], 0.5);
    c.put(x, y, col);
  }
  // 천장 몰딩
  c.rect(0, 0, W, 2, T.wall[0]);
  c.hline(0, W - 1, 2, T.wall[2]);
  c.hline(0, W - 1, 3, mix(T.wall[1], T.wall[0], 0.5));
  // 허리 몰딩과 아래 벽
  const rail = FY - 18;
  c.rect(0, rail + 2, W, FY - rail - 2, mix(T.wall[1], T.wall[0], 0.45));
  c.hline(0, W - 1, rail, T.wood[2]);
  c.hline(0, W - 1, rail + 1, T.wood[0]);
  // 걸레받이
  c.rect(0, FY - 4, W, 4, T.wood[1]);
  c.hline(0, W - 1, FY - 4, T.wood[2]);
  c.hline(0, W - 1, FY - 1, OL);
  // 바닥: 벽과 나란한 마루, 앞으로 올수록 널이 넓어진다
  const seams = [FY + 4, FY + 9, FY + 15, FY + 22, FY + 30, FY + 39, FY + 49];
  for (let y = FY; y < H; y++) {
    const row = seams.findIndex((s) => y < s);
    for (let x = 0; x < W; x++) {
      let col = T.floor[1];
      const prev = row <= 0 ? FY : seams[row - 1];
      if (y === prev && row > 0) col = T.floor[0];
      else if (y === prev + 1) col = mix(T.floor[1], T.floor[2], 0.6);
      // 널 이음매 (줄마다 엇갈리게)
      const span = 26 + (row & 1) * 7, off = (row * 13) % span;
      if ((x + off) % span === 0 && y > prev) col = T.floor[0];
      // 나뭇결 점
      if (hash(x, y, 3) > 0.93) col = mix(col, T.floor[0], 0.5);
      c.put(x, y, col);
    }
  }
  // 바닥 앞쪽은 아주 조금 어둡게 (화면 아래 가장자리)
  for (let y = H - 6; y < H; y++) for (let x = 0; x < W; x++) c.put(x, y, mix(c.rgb(x, y), T.floor[0], (y - (H - 6)) / 12));
  paintWindowFrame(c);
  paintDoorway(c);
  paintDecor(c);
  return c;
}

// ───────────────────────── 창문 ─────────────────────────
function paintWindowFrame(c: Canvas) {
  const { x, y, w, h } = win;
  // 유리 자리는 비워 둔다 (뒤에 창밖 레이어)
  for (let j = y + 2; j < y + h - 2; j++) for (let i = x + 2; i < x + w - 2; i++) c.erase(i, j);
  const frame = T.white;
  const ring = (x0: number, y0: number, x1: number, y1: number, col: C) => { c.hline(x0, x1, y0, col); c.hline(x0, x1, y1, col); c.vline(x0, y0, y1, col); c.vline(x1, y0, y1, col); };
  ring(x - 1, y - 1, x + w, y + h, OL);
  ring(x, y, x + w - 1, y + h - 1, frame[2]);
  ring(x + 1, y + 1, x + w - 2, y + h - 2, frame[1]);
  c.vline(x + w - 2, y + 1, y + h - 2, frame[0]);
  // 창살 (가운데 세로, 위쪽 가로)
  const mx = x + Math.floor(w / 2), my = y + 15;
  c.vline(mx - 1, y + 2, y + h - 3, frame[1]); c.vline(mx, y + 2, y + h - 3, frame[0]);
  c.hline(x + 2, x + w - 3, my, frame[1]); c.hline(x + 2, x + w - 3, my + 1, frame[0]);
  // 창턱
  const sy = y + h;
  c.rect(x - 3, sy, w + 6, 3, frame[2]);
  c.hline(x - 3, x + w + 2, sy + 2, frame[0]);
  c.hline(x - 4, x + w + 3, sy + 3, OL);
  c.vline(x - 4, sy, sy + 2, OL); c.vline(x + w + 3, sy, sy + 2, OL);
  c.hline(x - 3, x + w + 2, sy - 1 + 0, OL);
  // 창턱 아래 그림자
  for (let i = x - 3; i <= x + w + 2; i++) c.px(i, sy + 4, hex('#827c78'), 0.3);
}

/** 창밖: 하늘, 먼 도시(2069년의 가는 탑들), 가까운 아파트, 봄 나무는 따로(흔들림 프레임). */
export function paintOutside(): Canvas {
  const c = new Canvas(W, H);
  const { x, y, w, h } = win;
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    const t = (j - y) / h;
    const d = ((i * 7 + j * 3) % 4) / 4;
    c.put(i, j, t + d * 0.25 < 0.45 ? T.sky[1] : t + d * 0.25 < 0.8 ? mix(T.sky[1], T.sky[2], 0.5) : T.sky[2]);
  }
  // 구름 한 점
  c.ellipse(x + 9, y + 7, 5, 1.6, hex('#eef6fa'));
  c.ellipse(x + 12, y + 6, 3, 1.4, hex('#f6fafc'));
  // 먼 탑들
  const far = hex('#a9c0d0'), farL = hex('#bccfdc');
  const towers: [number, number, number][] = [[2, 3, 20], [7, 2, 26], [11, 4, 17], [20, 3, 23], [25, 2, 30], [29, 4, 19]];
  for (const [tx, tw, th] of towers) {
    c.rect(x + tx, y + h - th, tw, th, far);
    c.vline(x + tx, y + h - th, y + h - 1, farL);
    c.put(x + tx + (tw >> 1), y + h - th - 1, far);
  }
  // 둥근 지붕 건물
  c.ellipse(x + 17, y + h - 14, 4, 3, farL);
  c.rect(x + 13, y + h - 14, 9, 14, farL);
  // 가까운 아파트
  const apt = hex('#d3dade'), aptS = hex('#bcc6cc');
  c.rect(x + 20, y + h - 13, 16, 13, apt);
  c.vline(x + 35, y + h - 13, y + h - 1, aptS);
  for (let j = y + h - 11; j < y + h - 2; j += 3) for (let i = x + 22; i < x + 34; i += 3) c.put(i, j, hex('#9fb4c4'));
  return c;
}

/** 창밖 나무 4프레임: 초록 나무와 벚나무가 살짝 흔들린다. */
export function paintTrees(frame: number): Canvas {
  const c = new Canvas(W, H);
  const { x, y, h } = win;
  const sway = [0, 1, 0, -1][frame];
  const blob = (cx: number, cy: number, rx: number, ry: number, tone: Tone, seed: number) => {
    for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) {
      const dx = (i + 0.5 - cx) / rx, dy = (j + 0.5 - cy) / ry;
      const r2 = dx * dx + dy * dy + (hash(i, j, seed) - 0.5) * 0.35;
      if (r2 > 1) continue;
      c.put(i, j, dx + dy < -0.5 ? tone[2] : dx + dy > 0.5 ? tone[0] : tone[1]);
    }
  };
  // 줄기
  c.rect(x + 8, y + h - 6, 1, 6, T.woodDark[1]);
  c.rect(x + 27, y + h - 5, 1, 5, T.woodDark[1]);
  blob(x + 8 + sway * 0.5, y + h - 9, 7, 5, T.plant, 4);
  blob(x + 28 + sway * 0.5, y + h - 8, 7, 5, T.pink, 9);
  // 꽃잎 점
  for (let k = 0; k < 6; k++) c.put(x + 23 + Math.floor(hash(k, frame, 2) * 11), y + h - 12 + Math.floor(hash(frame, k, 5) * 8), hex('#fbe8ec'));
  return c;
}

/** 커튼: open 0(닫힘, 가운데 틈만)~1(활짝), sway는 아래 끝 흔들림 단계. */
export function paintCurtains(open: number, sway = 0): Canvas {
  const c = new Canvas(W, H);
  const top = cur.rodY + 1, bot = cur.bottom;
  const leftIn = Math.round(cur.gap[0] + (cur.x0 + 11 - cur.gap[0]) * open);
  const rightIn = Math.round(cur.gap[1] + (cur.x1 - 11 - cur.gap[1]) * open);
  const panel = (x0: number, x1: number, side: -1 | 1) => {
    const w = x1 - x0 + 1;
    const p = obj(w, bot - top + 1, (q) => {
      const n = Math.max(3, Math.round(w / 4));
      for (let j = 0; j < q.h; j++) for (let i = 0; i < w; i++) {
        // 주름: 접힐수록(열릴수록) 촘촘하다
        const u = (i / w) * n;
        const f = u - Math.floor(u);
        let col = f < 0.3 ? T.curtain[2] : f < 0.75 ? T.curtain[1] : T.curtain[0];
        // 밑단이 살짝 흔들린다
        const hemWave = Math.round(Math.sin((i + sway * 2) * 0.9) * (sway ? 0.8 : 0.4));
        if (j > q.h - 3 + hemWave) { if (j > q.h - 2 + hemWave) continue; col = T.curtain[0]; }
        // 묶은 끈 (열렸을 때)
        if (open > 0.85 && j >= 30 && j <= 31) col = j === 30 ? T.mint[2] : T.mint[0];
        // 닫힌 커튼은 뒤에서 빛을 받아 따뜻하게 비친다
        if (open < 0.5) {
          const gx = x0 + i, gy = top + j;
          if (gx >= win.x && gx < win.x + win.w && gy >= win.y && gy < win.y + win.h) col = mix(col, hex('#fff3d6'), 0.35 * (1 - open * 2));
        }
        q.put(i, j, col);
      }
      // 링 자리 (위쪽 두 줄 촘촘히)
      for (let i = 1; i < w; i += 3) q.put(i, 0, T.curtain[0]);
    });
    c.blit(p, x0 - 1, top - 1);
    void side;
  };
  panel(cur.x0 + 1, leftIn, -1);
  panel(rightIn, cur.x1 - 1, 1);
  // 커튼 봉
  const rod = obj(cur.x1 - cur.x0 + 5, 2, (q) => { q.hline(0, q.w - 1, 0, T.wood[2]); q.hline(0, q.w - 1, 1, T.wood[0]); });
  c.blit(rod, cur.x0 - 3, cur.rodY - 1);
  for (const fx of [cur.x0 - 4, cur.x1 + 1]) c.blit(obj(3, 3, (q) => { q.rect(0, 0, 3, 3, T.wood[1]); q.put(0, 0, T.wood[2]); }), fx, cur.rodY - 2);
  return c;
}

// ───────────────────────── 방문과 복도 ─────────────────────────
function paintDoorway(c: Canvas) {
  const { x, y, w, h } = door;
  // 복도 (문 안쪽, 따뜻하게 밝다)
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    const t = (j - y) / h;
    c.put(i, j, j > y + h - 8 ? (j === y + h - 8 ? T.wood[2] : T.floor[2]) : mix(hex('#f1e6cf'), hex('#e2d4b8'), t));
  }
  // 복도 벽의 액자와 조명
  c.rect(x + 12, y + 12, 6, 5, OL); c.rect(x + 13, y + 13, 4, 3, T.sky[2]); c.put(x + 15, y + 14, T.plant[1]);
  c.rect(x + 3, y + 2, 5, 1, hex('#fff6e0'));
  // 문틀
  const fr = (x0: number, y0: number, x1: number, y1: number, col: C) => { c.hline(x0, x1, y0, col); c.vline(x0, y0, y1, col); c.vline(x1, y0, y1, col); };
  fr(x - 3, y - 3, x + w + 2, FY - 1, OL);
  fr(x - 2, y - 2, x + w + 1, FY - 1, T.wood[2]);
  fr(x - 1, y - 1, x + w, FY - 1, T.wood[0]);
  // 전등 스위치
  const sw = L.lightSwitch;
  c.blit(obj(3, 5, (q) => { q.rect(0, 0, 3, 5, T.white[1]); q.rect(1, 1, 1, 2, T.white[0]); }), sw.x - 1, sw.y - 1);
}

/** 문짝: 0 닫힘, 1 조금 열림, 2 활짝(복도 쪽으로 열려 경첩 쪽에 얇게 보인다). */
export function paintDoor(state: 0 | 1 | 2): Canvas {
  const c = new Canvas(W, H);
  const { x, y, w, h } = door;
  const leafW = state === 0 ? w : state === 1 ? 12 : 4;
  const leaf = obj(leafW, h, (q) => {
    q.rect(0, 0, leafW, h, state === 0 ? T.wood[1] : T.wood[0]);
    if (leafW > 6) {
      // 판넬 두 개
      const pw = leafW - 6;
      for (const [py, ph] of [[4, 15], [23, 15]] as const) {
        q.rect(3, py, pw, ph, state === 0 ? T.wood[0] : T.woodDark[2]);
        q.hline(3, 3 + pw - 1, py + ph, T.wood[2]);
        q.vline(3 + pw, py, py + ph, T.wood[2]);
      }
      // 손잡이
      const kx = state === 0 ? leafW - 4 : leafW - 3;
      q.rect(kx, 21, 2, 2, hex('#d8b060')); q.put(kx, 21, hex('#f0d68c')); q.put(kx + 1, 22, hex('#a8843c'));
    } else {
      q.vline(leafW - 1, 0, h - 1, T.wood[1]);
    }
  });
  c.blit(leaf, x - 1, y - 1);
  return c;
}

// ───────────────────────── 벽 장식 ─────────────────────────
function paintDecor(c: Canvas) {
  // 침대 머리 위 우주 포스터
  c.blit(obj(14, 19, (q) => {
    q.rect(0, 0, 14, 19, T.navy[1]);
    for (const [sx, sy] of [[2, 2], [10, 3], [6, 6], [12, 9], [3, 12], [9, 15], [1, 16]]) q.put(sx, sy, hex('#f2eee4'));
    q.ellipse(8.5, 10.5, 4, 4, T.coral[1]); q.ellipse(7.8, 9.8, 2.2, 2.2, T.coral[2]);
    q.hline(2, 13, 11, T.mustard[2]); q.hline(3, 12, 12, T.mustard[0]);
    q.rect(0, 17, 14, 2, T.navy[0]); q.hline(3, 10, 17, hex('#c9d4e8'));
  }), F.bed.x + 5, 30);
  // 엄마와 단둘이 찍은 사진 (나무 액자)
  c.blit(obj(9, 11, (q) => {
    q.rect(0, 0, 9, 11, T.wood[1]); q.rect(1, 1, 7, 9, T.sky[2]); q.rect(1, 7, 7, 3, T.plant[2]);
    q.rect(2, 3, 2, 2, hex('#4e3328')); q.rect(2, 5, 2, 3, T.mustard[2]); q.put(2, 5, hex('#f6c79e'));  // 하나
    q.rect(5, 5, 2, 2, hex('#c48a5a')); q.rect(5, 7, 2, 2, T.blue[2]);                                   // 아이
  }), F.nightstand.x + 5, 50);
  // 아이가 그린 엄마와 나 (테이프로 붙인 그림)
  c.blit(obj(13, 10, (q) => {
    q.rect(0, 0, 13, 10, T.white[2]); q.vline(12, 0, 9, T.white[0]);
    q.ellipse(4, 3, 2, 2, hex('#e9b48e')); q.hline(2, 6, 1, hex('#4e3328')); q.vline(2, 1, 5, hex('#4e3328')); q.vline(6, 1, 5, hex('#4e3328'));
    q.vline(4, 5, 8, T.coral[1]); q.hline(3, 5, 6, T.coral[1]);
    q.ellipse(9, 5, 1.6, 1.6, hex('#e9b48e')); q.hline(8, 10, 3, hex('#c48a5a'));
    q.vline(9, 7, 8, T.blue[1]); q.hline(6, 8, 6, hex('#9a7a6a'));
    q.put(11, 1, T.mustard[1]); q.put(10, 1, T.mustard[1]); q.put(11, 2, T.mustard[1]);
  }), F.desk.x + 4, 52);
  for (const [tx, ty] of [[F.desk.x + 4, 52], [F.desk.x + 15, 52]]) c.rect(tx, ty, 3, 1, hex('#f0e6c8'));
  // 4월 달력 (12일에 동그라미)
  c.blit(obj(11, 14, (q) => {
    q.rect(0, 0, 11, 14, T.white[2]); q.rect(0, 0, 11, 4, T.coral[1]);
    text(q, '4', 4, 0, T.white[2]);
    q.put(4, 0, T.coral[1]);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) q.put(1 + i * 2, 6 + j * 2, T.metal[0]);
    q.rect(4, 7, 3, 3, T.coral[0]); q.put(5, 8, T.white[2]);
  }), F.desk.x + 21, 47);
  q2Growth(c);
  // 책상 위 벽선반: 작은 선인장, 별 모양 무드등, 상장 액자
  const sx = F.desk.x + 2, sy = 38;
  c.blit(obj(26, 2, (q) => { q.hline(0, 25, 0, T.wood[2]); q.hline(0, 25, 1, T.wood[0]); }), sx - 1, sy - 1);
  c.blit(obj(4, 6, (q) => { q.rect(0, 3, 4, 3, T.coral[1]); q.hline(0, 3, 3, T.coral[2]); q.rect(1, 0, 2, 3, T.plant[1]); q.put(1, 0, T.plant[2]); }), sx + 1, sy - 7);
  c.blit(obj(5, 5, (q) => { q.poly([[2.5, 0], [3.4, 1.8], [5, 2], [3.8, 3.2], [4.2, 5], [2.5, 4], [0.8, 5], [1.2, 3.2], [0, 2], [1.6, 1.8]], T.mustard[2]); }), sx + 8, sy - 6);
  c.blit(obj(8, 6, (q) => { q.rect(0, 0, 8, 6, T.wood[1]); q.rect(1, 1, 6, 4, T.white[2]); q.hline(2, 5, 2, T.metal[1]); q.put(5, 3, T.coral[1]); }), sx + 16, sy - 7);
  // 포스터 옆 야광 별 스티커
  for (const [px, py] of [[F.bed.x - 2, 34], [F.bed.x + 24, 28], [F.bed.x + 27, 40], [F.bed.x + 1, 44]]) {
    c.put(px, py, hex('#f1ead0')); c.put(px - 1, py, hex('#e6dcbc')); c.put(px + 1, py, hex('#e6dcbc')); c.put(px, py - 1, hex('#e6dcbc')); c.put(px, py + 1, hex('#e6dcbc'));
  }
  // 콘센트
  c.blit(obj(3, 3, (q) => { q.rect(0, 0, 3, 3, T.white[1]); q.put(1, 1, T.white[0]); }), F.bed.x + F.bed.w + 6, FY - 10);
}

/** 키재기 띠: 연필로 그은 눈금과 날짜 점. */
function q2Growth(c: Canvas) {
  const gx = 138;
  c.blit(obj(3, 36, (q) => {
    q.rect(0, 0, 3, 36, T.white[2]);
    for (let j = 1; j < 36; j += 3) q.put(0, j, T.metal[0]);
    q.vline(2, 0, 35, T.white[0]);
    // 해마다 잰 자리 (점점 높아진다)
    for (const [my, col] of [[24, T.blue[1]], [19, T.mustard[1]], [14, T.coral[1]], [11, T.plant[0]]] as const) { q.put(0, my, col); q.put(1, my, col); q.put(2, my, col); }
  }), gx, FY - 42);
}

// ───────────────────────── 가구와 소품 ─────────────────────────
export function paintProps(): Canvas {
  const c = new Canvas(W, H);
  plant(c);
  nightstand(c);
  bed(c);
  rug(c);
  desk(c);
  shelf(c);
  bag(c);
  toys(c);
  chair(c);
  return c;
}

/** 그림자는 바닥 픽셀이 필요하므로 build에서 뒤판에 직접 찍는다. */
export function paintShadows(back: Canvas): void {
  const n = F.nightstand, b = F.bed, d = F.desk, s = F.shelf;
  floorShadow(back, n.x + 1, n.x + n.w + 1, FY, FY + n.depth + 1);
  floorShadow(back, b.x + 1, b.x + b.w + 2, FY, FY + b.depth + 1);
  floorShadow(back, d.x + 1, d.x + d.w + 1, FY, FY + d.depth + 1, 0.25);
  floorShadow(back, s.x + 1, s.x + s.w + 1, FY, FY + s.depth + 1);
  floorShadow(back, F.chair.x, F.chair.x + F.chair.w + 1, FY + F.chair.depth - 3, FY + F.chair.depth + 1, 0.3);
  floorShadow(back, F.plant.x, F.plant.x + F.plant.w, FY + 5, FY + 9, 0.3);
}

function plant(c: Canvas) {
  const x = F.plant.x, bottom = FY + 8;
  // 화분
  c.blit(obj(9, 8, (q) => {
    q.rect(0, 0, 9, 8, T.coral[0]); q.rect(1, 0, 7, 8, mix(T.coral[0], T.wood[1], 0.4));
    q.hline(0, 8, 0, T.coral[1]); q.hline(0, 8, 1, T.coral[0]); q.vline(1, 2, 7, mix(T.coral[1], T.wood[2], 0.3));
  }), x + 1, bottom - 9);
  // 잎 (몬스테라 같은 큰 잎)
  const leaves: [number, number, number, number][] = [[4, -20, 4, 3], [9, -17, 4, 3], [1, -14, 3.5, 2.6], [7, -12, 4, 2.6], [11, -24, 3, 2.4], [3, -26, 3, 2.2]];
  const leafC = new Canvas(16, 30);
  leafC.vline(6, 10, 27, T.plant[0]); leafC.vline(9, 14, 27, T.plant[0]);
  for (const [lx, ly, rx, ry] of leaves) {
    leafC.ellipse(lx + 1.5, ly + 29, rx, ry, (i, j) => (i + j < lx + ly + 28 ? T.plant[2] : T.plant[1]));
    leafC.put(Math.round(lx + 1.5), Math.round(ly + 29), T.plant[0]);
  }
  addOutline(leafC, OL);
  c.blit(leafC, x - 1, bottom - 37);
}

function nightstand(c: Canvas) {
  const n = F.nightstand;
  const yTop = FY - n.h;
  c.blit(obj(n.w, n.depth + n.h, (q) => {
    boxShape(q, 0, 0, n.w, n.depth, n.h - 2, T.wood, T.wood);
    q.hline(1, n.w - 2, n.depth + 5, T.wood[0]); q.hline(1, n.w - 2, n.depth + 6, T.wood[2]);
    q.rect((n.w >> 1) - 1, n.depth + 2, 3, 1, T.woodDark[0]);
    q.rect((n.w >> 1) - 1, n.depth + 8, 3, 1, T.woodDark[0]);
    q.rect(0, n.depth + n.h - 2, 2, 2, T.woodDark[1]); q.rect(n.w - 2, n.depth + n.h - 2, 2, 2, T.woodDark[1]);
  }), n.x - 1, yTop - 1);
  // 스탠드 (뒤 오른쪽)
  c.blit(obj(7, 11, (q) => {
    q.poly([[1, 0], [6, 0], [7, 5], [0, 5]], T.cream[2]); q.hline(0, 6, 4, T.cream[0]);
    q.rect(3, 5, 1, 4, T.metal[1]); q.rect(1, 9, 5, 2, T.mint[1]); q.hline(1, 5, 9, T.mint[2]);
  }), n.x + n.w - 8, yTop - 9);
  // 시계 7:00
  c.blit(obj(15, 7, (q) => {
    q.rect(0, 0, 15, 7, T.charcoal[1]); q.hline(0, 14, 0, T.charcoal[2]);
    text(q, '7:00', 1, 1, hex('#ffd38a'));
  }), n.x + 1, yTop - 6);
  // 물컵 (투명, 물이 반)
  c.blit(obj(3, 5, (q) => { q.rect(0, 0, 3, 5, hex('#dcecef')); q.rect(0, 2, 3, 3, hex('#a9d1dc')); q.put(0, 0, hex('#ffffff')); }), n.x + 15, yTop + 1);
  // 동화책
  c.blit(obj(7, 2, (q) => { q.rect(0, 0, 7, 2, T.mustard[1]); q.hline(0, 6, 0, T.mustard[2]); q.put(6, 1, T.white[2]); }), n.x + 3, yTop + 4);
}

function bed(c: Canvas) {
  const b = F.bed;
  const top = FY - b.h; // 매트리스 윗면 뒤쪽 y
  const x = b.x;
  // 머리판 (벽에 붙어 있다)
  c.blit(obj(b.w, b.headboard + 1, (q) => {
    q.rect(0, 3, b.w, b.headboard - 2, T.wood[1]);
    q.ellipse(b.w / 2, 4, b.w / 2, 4, T.wood[1]);
    q.ellipse(b.w / 2, 4.5, b.w / 2 - 2, 3, T.wood[2]);
    q.rect(2, 5, b.w - 4, b.headboard - 6, T.wood[2]);
    for (let i = 5; i < b.w - 4; i += 4) q.vline(i, 7, b.headboard - 2, T.wood[0]);
    q.rect(0, 3, 2, b.headboard - 2, T.wood[0]); q.rect(b.w - 2, 3, 2, b.headboard - 2, T.wood[0]);
  }), x - 1, top - b.headboard - 1);
  // 매트리스 윗면 + 발치 앞면
  c.blit(obj(b.w, b.depth + 12, (q) => {
    q.rect(0, 0, b.w, b.depth, T.white[1]);
    q.hline(0, b.w - 1, 0, T.white[0]);
    q.rect(0, b.depth, b.w, 3, T.white[2]); q.hline(0, b.w - 1, b.depth + 2, T.white[0]);   // 매트리스 앞면
    q.rect(0, b.depth + 3, b.w, 6, T.wood[1]); q.hline(0, b.w - 1, b.depth + 3, T.wood[2]); // 침대 틀
    q.hline(2, b.w - 3, b.depth + 6, T.wood[0]);
    q.rect(0, b.depth + 9, 3, 3, T.woodDark[1]); q.rect(b.w - 3, b.depth + 9, 3, 3, T.woodDark[1]); // 다리
  }), x - 1, top - 1);
  // 베개
  c.blit(obj(19, 8, (q) => {
    q.ellipse(9.5, 4, 9.5, 4, T.cream[1]); q.ellipse(8.5, 3.2, 7, 2.4, T.cream[2]);
    q.hline(3, 15, 7, T.cream[0]);
  }), x + 3, top - 1);
  // 곰 인형 (머리판 오른쪽 구석)
  c.blit(obj(6, 7, (q) => {
    q.ellipse(3, 2.5, 2.5, 2.5, T.wood[1]); q.put(1, 0, T.wood[0]); q.put(5, 0, T.wood[0]);
    q.ellipse(3, 5.5, 3, 2, T.wood[0]); q.put(2, 2, OL); q.put(4, 2, OL); q.put(3, 3, T.cream[2]);
  }), x + b.w - 7, top - 4);
}

function rug(c: Canvas) {
  const r = F.rug;
  const w = r.x1 - r.x0, h = r.y1 - r.y0;
  c.blit(obj(w, h, (q) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      // 모서리를 둥글게
      const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
      if (ex + ey < 3) continue;
      let col = T.mint[1];
      if (ex === 2 || ey === 2) col = T.cream[2];
      else if (ex === 4 || ey === 4) col = T.mint[0];
      else if (((i >> 2) + (j >> 1)) % 4 === 0 && ex > 5 && ey > 5) col = T.mint[2];
      q.put(i, j, col);
    }
  }, mix(T.mint[0], OL, 0.5)), r.x0 - 1, r.y0 - 1);
}

function desk(c: Canvas) {
  const d = F.desk;
  const yTop = FY - d.h;
  c.blit(obj(d.w, d.depth + d.h, (q) => {
    // 상판
    q.rect(0, 0, d.w, d.depth, T.wood[2]); q.hline(0, d.w - 1, d.depth - 1, T.wood[1]);
    q.rect(0, d.depth, d.w, 2, T.wood[1]); q.hline(0, d.w - 1, d.depth + 1, T.wood[0]);
    // 왼쪽: 다리 사이로 무릎 공간
    q.rect(0, d.depth + 2, 2, d.h - 2, T.wood[1]);
    q.rect(2, d.depth + 2, 19, d.h - 2, mix(T.wall[0], T.wood[0], 0.4));
    q.hline(2, 20, d.depth + 2, T.woodDark[1]);
    // 오른쪽 서랍장
    q.rect(21, d.depth + 2, d.w - 21, d.h - 2, T.wood[1]);
    q.vline(21, d.depth + 2, d.depth + d.h - 1, T.wood[0]);
    for (const dy of [6, 10]) { q.hline(22, d.w - 1, d.depth + dy, T.wood[0]); q.hline(22, d.w - 1, d.depth + dy + 1, T.wood[2]); }
    for (const dy of [4, 8, 12]) q.rect(27, d.depth + dy, 3, 1, T.woodDark[0]);
  }), d.x - 1, yTop - 1);
  // 책상 위: 민트 스탠드, 학습 단말(2069년), 교과서, 공책, 필통, 연필, 지우개
  c.blit(obj(7, 13, (q) => {
    q.poly([[0, 0], [5, 0], [6, 3], [1, 3]], T.mint[1]); q.hline(1, 5, 0, T.mint[2]);
    q.vline(2, 3, 10, T.metal[1]); q.put(1, 4, T.metal[2]); q.rect(0, 11, 6, 2, T.mint[0]);
  }), d.x + 1, yTop - 12);
  c.blit(obj(11, 9, (q) => {
    q.rect(0, 0, 11, 7, T.charcoal[1]); q.rect(1, 1, 9, 5, hex('#4d6a86'));
    q.hline(2, 6, 2, hex('#8fc0e0')); q.hline(2, 8, 4, hex('#6d97b8')); q.put(9, 1, hex('#bfe3f5'));
    q.rect(4, 7, 3, 2, T.metal[0]);
  }), d.x + 10, yTop - 8);
  c.blit(obj(8, 5, (q) => {
    q.rect(0, 3, 8, 2, T.blue[1]); q.hline(0, 7, 3, T.blue[2]);
    q.rect(1, 1, 7, 2, T.coral[1]); q.hline(1, 7, 1, T.coral[2]);
    q.rect(0, 0, 6, 1, T.mustard[1]);
  }), d.x + d.w - 10, yTop - 4);
  c.blit(obj(9, 3, (q) => { q.rect(0, 0, 9, 3, T.white[2]); q.vline(4, 0, 2, T.white[0]); q.hline(1, 3, 1, T.metal[1]); q.hline(5, 7, 1, T.metal[1]); }), d.x + 5, yTop + 3);
  c.blit(obj(6, 2, (q) => { q.rect(0, 0, 6, 2, T.pink[1]); q.hline(0, 5, 0, T.pink[2]); }), d.x + 17, yTop + 4);
  c.hline(d.x + 16, d.x + 21, yTop + 7, T.mustard[0]); c.put(d.x + 21, yTop + 7, T.coral[1]);
  c.rect(d.x + 26, yTop + 6, 2, 1, T.white[2]); c.put(d.x + 27, yTop + 6, T.coral[2]);
}

function chair(c: Canvas) {
  const ch = F.chair;
  const front = FY + ch.depth; // 의자 앞다리가 닿는 y
  // 책상에서 뒤로 빠진 의자: 등받이가 화면 쪽
  c.blit(obj(ch.w, 26, (q) => {
    // 좌판
    q.rect(0, 9, ch.w, 5, T.wood[2]); q.hline(0, ch.w - 1, 13, T.wood[0]);
    q.rect(1, 10, ch.w - 2, 2, T.mint[1]); q.hline(1, ch.w - 2, 10, T.mint[2]);
    // 다리
    q.rect(0, 14, 2, 12, T.wood[1]); q.rect(ch.w - 2, 14, 2, 12, T.wood[0]);
    q.rect(3, 14, 1, 7, T.wood[0]); q.rect(ch.w - 4, 14, 1, 7, T.wood[0]);
    // 등받이 (앞쪽)
    q.rect(0, 0, 2, 14, T.wood[1]); q.rect(ch.w - 2, 0, 2, 14, T.wood[0]);
    q.rect(0, 0, ch.w, 3, T.wood[1]); q.hline(0, ch.w - 1, 0, T.wood[2]);
    q.rect(2, 6, ch.w - 4, 1, T.wood[0]);
  }), ch.x - 1, front - 27);
}

function shelf(c: Canvas) {
  const s = F.shelf;
  const yTop = FY - s.h;
  const inner = s.h - 4;
  c.blit(obj(s.w, s.depth + s.h, (q) => {
    q.rect(0, 0, s.w, s.depth, T.wood[2]); q.hline(0, s.w - 1, s.depth - 1, T.wood[1]);
    q.rect(0, s.depth, s.w, s.h, T.wood[1]);
    q.rect(2, s.depth + 2, s.w - 4, inner - 2, T.woodDark[2]);
    for (let k = 1; k < 4; k++) { const yy = s.depth + 2 + k * 10; q.hline(2, s.w - 3, yy, T.wood[1]); q.hline(2, s.w - 3, yy + 1, T.wood[0]); }
    q.vline(s.w - 1, s.depth, s.depth + s.h - 1, T.wood[0]);
  }), s.x - 1, yTop - 1);
  const x0 = s.x + 2, shelfY = (k: number) => yTop + s.depth + 2 + k * 10; // k번째 칸 위쪽
  // 1칸: 지구본, 로봇 장난감
  c.blit(obj(5, 7, (q) => { q.ellipse(2.5, 2.5, 2.5, 2.5, T.blue[1]); q.put(1, 1, T.plant[2]); q.put(3, 3, T.plant[1]); q.rect(2, 5, 1, 1, T.metal[0]); q.rect(1, 6, 3, 1, T.wood[0]); }), x0, shelfY(0) + 1);
  c.blit(obj(5, 7, (q) => { q.rect(0, 0, 5, 4, T.metal[2]); q.put(1, 1, T.mint[0]); q.put(3, 1, T.mint[0]); q.rect(1, 4, 3, 3, T.metal[1]); q.put(2, 0, T.coral[1]); }), x0 + 8, shelfY(0) + 1);
  // 2, 3칸: 책
  const books = [T.coral, T.blue, T.mustard, T.mint, T.white, T.plant, T.pink, T.navy];
  for (const k of [1, 2]) {
    let bx = x0;
    let i = k * 3;
    while (bx < s.x + s.w - 4) {
      const bw = 2 + ((i * 5) % 2), bh = 6 + ((i * 7) % 3);
      const col = books[i % books.length];
      c.rect(bx, shelfY(k + 1) - bh, bw, bh, col[1]);
      c.vline(bx, shelfY(k + 1) - bh, shelfY(k + 1) - 1, col[2]);
      c.hline(bx, bx + bw - 1, shelfY(k + 1) - bh + 2, col[0]);
      bx += bw + (i % 4 === 0 ? 1 : 0);
      i++;
    }
  }
  // 4칸: 상자와 공
  c.blit(obj(7, 5, (q) => { q.rect(0, 0, 7, 5, T.cream[1]); q.hline(0, 6, 0, T.cream[2]); q.rect(3, 2, 1, 1, T.wood[0]); }), x0, shelfY(3) + 3);
  c.blit(obj(4, 4, (q) => { q.ellipse(2, 2, 2, 2, T.coral[1]); q.put(1, 1, T.coral[2]); }), x0 + 9, shelfY(3) + 4);
}

function bag(c: Canvas) {
  const b = F.bag;
  // 확정 도트의 빨간 책가방
  c.blit(obj(9, 10, (q) => {
    q.rect(0, 1, 9, 9, T.red[1]); q.rect(1, 0, 7, 1, T.red[1]);
    q.vline(0, 1, 9, T.red[2]); q.vline(8, 1, 9, T.red[0]);
    q.rect(1, 5, 7, 4, T.red[0]); q.hline(1, 7, 5, T.red[2]);
    q.rect(4, 6, 1, 2, T.mustard[2]);
    q.hline(2, 6, 0, T.red[2]);
  }), b.x - 1, b.y - 1);
}

function toys(c: Canvas) {
  const r = F.rug;
  const cube = (x: number, y: number, t: Tone, mark: C) => c.blit(obj(5, 5, (q) => {
    q.rect(0, 0, 5, 2, t[2]); q.rect(0, 2, 5, 3, t[1]); q.vline(4, 2, 4, t[0]); q.put(2, 3, mark);
  }), x - 1, y - 1);
  cube(r.x0 + 10, r.y0 + 5, T.mustard, T.white[2]);
  cube(r.x0 + 16, r.y0 + 7, T.coral, T.white[2]);
  cube(r.x0 + 13, r.y0 + 1, T.blue, T.white[2]);
  // 펼쳐 둔 그림책
  c.blit(obj(11, 4, (q) => {
    q.rect(0, 0, 5, 4, T.white[2]); q.rect(6, 0, 5, 4, T.white[1]); q.vline(5, 0, 3, T.coral[0]);
    q.rect(1, 1, 3, 2, T.sky[1]); q.hline(7, 9, 1, T.metal[1]); q.hline(7, 9, 2, T.metal[1]);
  }), r.x1 - 22, r.y0 + 8);
}
