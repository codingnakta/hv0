// 소복소복 그림체 도구: 평면 2~3단 명암으로 칠한 뒤, 물체 실루엣 바깥에 1칸 외곽선을 두른다.
import { Canvas, type C, hex, mix } from '../../lib/paint.ts';
import L from '../../../src/data/rooms/apartment_room.json' with { type: 'json' };

export { L };
export const W = L.size[0], H = L.size[1], FY = L.floorY;
export const OL = hex('#3a2e2c'); // 방 물건 외곽선 (따뜻한 진갈색)

const h = hex;
/** 세 단 명암: [그늘, 기본, 밝음]. */
export const T = {
  wall: [h('#d6cebf'), h('#e5dfd2'), h('#eee9de')],
  wood: [h('#9c8262'), h('#bfa584'), h('#d4bf9f')],
  woodDark: [h('#7a6249'), h('#8f7556'), h('#a68b6a')],
  floor: [h('#ae936f'), h('#c7ae8d'), h('#d5bf9f')],
  curtain: [h('#d2c8b4'), h('#e9e2d2'), h('#f5f0e5')],
  bedding: [h('#88a4a1'), h('#a8c0be'), h('#c3d6d3')],
  cream: [h('#ddd2bc'), h('#efe7d6'), h('#fbf6ec')],
  plant: [h('#637a58'), h('#819a75'), h('#9db58f')],
  sky: [h('#a6c9dc'), h('#bbd9e7'), h('#d6e9f1')],
  white: [h('#d9d4ca'), h('#f2eee4'), h('#fcfaf5')],
  mint: [h('#8fb7ad'), h('#a9cdc3'), h('#c8e2db')],
  navy: [h('#2e3a55'), h('#3d4c6d'), h('#56688c')],
  red: [h('#7a1e28'), h('#a82c34'), h('#c8504a')],
  coral: [h('#c26f5e'), h('#dd8c78'), h('#efab97')],
  mustard: [h('#b78d3c'), h('#d4ab55'), h('#e8c77a')],
  blue: [h('#5f84a8'), h('#7ea2c4'), h('#a3c1db')],
  pink: [h('#d895a3'), h('#ebb4bf'), h('#f6d3d9')],
  metal: [h('#8a8f98'), h('#aeb3bb'), h('#d0d4da')],
  charcoal: [h('#2e2f36'), h('#3e4049'), h('#565965')],
} satisfies Record<string, C[]>;
export type Tone = C[];

/** 작은 캔버스에 물체를 그리고 외곽선을 둘러 돌려준다(1칸 여백 포함). */
export function obj(w: number, hh: number, draw: (c: Canvas) => void, outline: C | null = OL): Canvas {
  const c = new Canvas(w + 2, hh + 2);
  const inner = new Canvas(w, hh);
  draw(inner);
  c.blit(inner, 1, 1);
  if (outline) addOutline(c, outline);
  return c;
}

/** 불투명 픽셀에 4방향으로 닿는 투명 픽셀을 외곽선으로 칠한다. */
export function addOutline(c: Canvas, col: C): void {
  const mark: number[] = [];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    if (c.alpha(x, y) > 0) continue;
    if (c.alpha(x - 1, y) > 0 || c.alpha(x + 1, y) > 0 || c.alpha(x, y - 1) > 0 || c.alpha(x, y + 1) > 0) mark.push(x, y);
  }
  for (let i = 0; i < mark.length; i += 2) c.put(mark[i], mark[i + 1], col);
}

/** 상자(윗면 + 앞면). 윗면 높이 = 깊이. x,y는 윗면 왼쪽 위. */
export function boxShape(c: Canvas, x: number, y: number, w: number, depth: number, hh: number, top: Tone, front: Tone): void {
  c.rect(x, y, w, depth, top[2]);
  c.hline(x, x + w - 1, y + depth - 1, top[1]);
  c.rect(x, y + depth, w, hh, front[1]);
  c.hline(x, x + w - 1, y + depth, front[2]);
  c.vline(x + w - 1, y + depth, y + depth + hh - 1, front[0]);
}

/** 바닥에 떨어지는 부드러운 그림자 (그림자 색 #827C78을 곱한다). */
export function floorShadow(c: Canvas, x0: number, x1: number, y0: number, y1: number, a = 0.35): void {
  const s = hex('#827c78');
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const p = c.get(x, y);
    if (!p[3]) continue;
    const m: C = [(p[0] * s[0]) / 255, (p[1] * s[1]) / 255, (p[2] * s[2]) / 255];
    const edge = (x === x0 || x === x1 || y === y1) ? 0.5 : 1;
    c.put(x, y, mix([p[0], p[1], p[2]], m, a * edge));
  }
}

/** 3x5 숫자 글꼴 (시계, 달력). */
const DIGITS: Record<string, string[]> = {
  '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'], '2': ['###', '..#', '###', '#..', '###'],
  '4': ['#.#', '#.#', '###', '..#', '..#'], '7': ['###', '..#', '.#.', '.#.', '.#.'], ':': ['.', '#', '.', '#', '.'],
};
export function text(c: Canvas, s: string, x: number, y: number, col: C): number {
  let cx = x;
  for (const ch of s) {
    const g = DIGITS[ch];
    if (!g) { cx += 2; continue; }
    g.forEach((row, yy) => [...row].forEach((v, xx) => { if (v === '#') c.put(cx + xx, y + yy, col); }));
    cx += g[0].length + 1;
  }
  return cx - x - 1;
}
