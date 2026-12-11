// 햇빛: 바닥·침대에 떨어지는 빛 조각과 공기 중의 빛줄기. 게임에서 SCREEN 합성으로 올린다.
// 계단식 알파(3단)와 베이어 디더로 픽셀 그림체를 지킨다(블룸 없음).
import { Canvas, bayer, hex } from '../../lib/paint.ts';
import { FY, L, W, H } from './px.ts';

const SUN = hex('#ffe4aa');
type P = [number, number];

function inPoly(pts: P[], x: number, y: number) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** 다각형을 알파 a로 칠한다. soft(x,y)는 0..1 세기 (가장자리 흐림). */
function fill(c: Canvas, pts: P[], a: number, soft: (x: number, y: number) => number = () => 1, steps = 3) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inPoly(pts, x + 0.5, y + 0.5)) continue;
    const s = soft(x, y) * a;
    // 빛 조각은 단으로 끊고, 단 경계에서만 체크무늬 디더 (빛줄기는 steps=0으로 매끈하게)
    const q = steps ? Math.round((s + (bayer(x, y) - 0.5) * 0.12) * steps) / steps : s;
    if (q <= 0.02) continue;
    const old = c.alpha(x, y) / 255;
    c.put(x, y, SUN, Math.round(Math.min(1, Math.max(old, q)) * 255));
  }
}

/** 커튼 틈으로 들어온 빛: 아이 얼굴 위 베개에 한 조각. */
export function lightGap(): { patch: Canvas; shaft: Canvas; dust: P[] } {
  const patch = new Canvas(W, H), shaft = new Canvas(W, H);
  const bx = L.furniture.bed.x;
  const target: P[] = [[bx + 6, FY - 12], [bx + 13, FY - 12], [bx + 19, FY], [bx + 12, FY]];
  fill(patch, target, 0.75, (x) => 1 - Math.abs(x - (bx + 12)) / 16);
  const g0 = L.curtain.gap[0], g1 = L.curtain.gap[1];
  const beam: P[] = [[g0 - 1, L.window.y + 2], [g1 + 2, L.window.y + 2], [bx + 21, FY], [bx + 4, FY - 12]];
  fill(shaft, beam, 0.2, (x, y) => 0.45 + 0.55 * ((y - L.window.y) / (FY - L.window.y)), 0);
  const dust: P[] = [];
  for (let k = 0; k < 40; k++) {
    const t = (k * 0.618) % 1, u = (k * 0.37) % 1;
    dust.push([Math.round(g0 + (bx + 12 - g0) * t + (u - 0.5) * 6), Math.round(L.window.y + 4 + (FY - 6 - L.window.y) * t)]);
  }
  return { patch, shaft, dust };
}

/** 커튼을 활짝 연 뒤: 창 모양 빛이 바닥과 침대에 비스듬히 떨어진다(창살 그림자 포함). */
export function lightOpen(): { patch: Canvas; shaft: Canvas; dust: P[] } {
  const patch = new Canvas(W, H), shaft = new Canvas(W, H);
  const w = L.window, bed = L.furniture.bed;
  const sk = 0.9; // 아래로 갈수록 오른쪽으로 밀린다
  const floorPts: P[] = [[w.x + 18, FY + 2], [w.x + w.w + 20, FY + 2], [w.x + w.w + 20 + 26 * sk, FY + 28], [w.x + 18 + 26 * sk, FY + 28]];
  fill(patch, floorPts, 0.6, (x, y) => {
    const mx = w.x + 18 + w.w / 2 + (y - FY - 2) * sk;
    return Math.abs(x - mx) < 1 ? 0 : 1; // 창살 그림자
  });
  const bedPts: P[] = [[bed.x + 1, FY - 10], [bed.x + 15, FY - 10], [bed.x + 25, FY + 12], [bed.x + 1, FY + 12]];
  fill(patch, bedPts, 0.5);
  const beam: P[] = [[w.x + 2, w.y + 2], [w.x + w.w - 2, w.y + 2], [w.x + w.w + 20 + 26 * sk, FY + 28], [w.x + 18, FY + 2]];
  fill(shaft, beam, 0.14, (x, y) => 0.4 + 0.6 * ((y - w.y) / (FY + 28 - w.y)), 0);
  const dust: P[] = [];
  for (let k = 0; k < 60; k++) {
    const t = (k * 0.618) % 1, u = (k * 0.414) % 1;
    dust.push([Math.round(w.x + 6 + u * (w.w + 30) + t * 20), Math.round(w.y + 6 + t * (FY + 10 - w.y))]);
  }
  return { patch, shaft, dust };
}
