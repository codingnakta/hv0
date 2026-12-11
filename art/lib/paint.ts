// 장면 그래픽을 만드는 작은 픽셀 페인터.
// 결과물은 PNG로 저장되고 게임이 그대로 불러온다. 외부 의존성 없음.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { encodePNG } from '../../tools/pixel-kit/src/png.ts';

export type C = readonly [number, number, number];
export type Fill = C | ((x: number, y: number) => C | null);
export type Pt = readonly [number, number];

export const hex = (s: string): C => {
  const h = s.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

export const mix = (a: C, b: C, t: number): C => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];

/** 결정적인 2D 해시 (0..1). */
export function hash(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** 부드러운 값 노이즈 (0..1). */
export function noise(x: number, y: number, seed = 0): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const s = (t: number) => t * t * (3 - 2 * t);
  const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
  const u = s(xf), v = s(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** 4x4 베이어 디더 임계값 (0..1). */
export const bayer = (x: number, y: number) => (BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

/** 그림자 색(#827C78)을 곱해 어둡게 한다. */
const SHADOW = hex('#827C78');
const SUN = hex('#FFE4AA');
export function dark(c: C, t: number): C {
  const m: C = [(c[0] * SHADOW[0]) / 255, (c[1] * SHADOW[1]) / 255, (c[2] * SHADOW[2]) / 255];
  return mix(c, m, t);
}
/** 햇빛 색으로 스크린 합성해 밝게 한다. */
export function light(c: C, t: number): C {
  const s: C = [255 - ((255 - c[0]) * (255 - SUN[0])) / 255, 255 - ((255 - c[1]) * (255 - SUN[1])) / 255, 255 - ((255 - c[2]) * (255 - SUN[2])) / 255];
  return mix(c, s, t);
}
/** 기준색에서 5단 명암을 만든다. [가장 어두움 .. 가장 밝음] */
export function ramp(base: string | C, spread = 1): C[] {
  const b = typeof base === 'string' ? hex(base) : base;
  return [dark(b, 1.15 * spread), dark(b, 0.55 * spread), b, light(b, 0.35 * spread), light(b, 0.7 * spread)];
}

export class Canvas {
  readonly w: number;
  readonly h: number;
  readonly d: Uint8ClampedArray;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.d = new Uint8ClampedArray(w * h * 4);
  }

  inside(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  /** 알파 합성으로 한 픽셀을 칠한다. */
  px(x: number, y: number, c: C, a = 1): void {
    x = Math.round(x);
    y = Math.round(y);
    if (!this.inside(x, y) || a <= 0) return;
    const i = (y * this.w + x) * 4;
    const da = this.d[i + 3] / 255;
    const oa = a + da * (1 - a);
    if (oa <= 0) return;
    for (let k = 0; k < 3; k++) this.d[i + k] = (c[k] * a + this.d[i + k] * da * (1 - a)) / oa;
    this.d[i + 3] = oa * 255;
  }

  /** 알파까지 그대로 덮어쓴다. */
  put(x: number, y: number, c: C, a = 255): void {
    if (!this.inside(x, y)) return;
    const i = (y * this.w + x) * 4;
    this.d[i] = c[0];
    this.d[i + 1] = c[1];
    this.d[i + 2] = c[2];
    this.d[i + 3] = a;
  }

  erase(x: number, y: number): void {
    if (!this.inside(x, y)) return;
    this.d[(y * this.w + x) * 4 + 3] = 0;
  }

  get(x: number, y: number): [number, number, number, number] {
    if (!this.inside(x, y)) return [0, 0, 0, 0];
    const i = (y * this.w + x) * 4;
    return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]];
  }

  rgb(x: number, y: number): C {
    const p = this.get(x, y);
    return [p[0], p[1], p[2]];
  }

  alpha(x: number, y: number): number {
    return this.get(x, y)[3];
  }

  private paint(x: number, y: number, f: Fill, a: number) {
    const c = typeof f === 'function' ? f(x, y) : f;
    if (c) this.px(x, y, c, a);
  }

  rect(x: number, y: number, w: number, h: number, f: Fill, a = 1): void {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.paint(i, j, f, a);
  }

  hline(x0: number, x1: number, y: number, f: Fill, a = 1) {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) this.paint(x, y, f, a);
  }

  vline(x: number, y0: number, y1: number, f: Fill, a = 1) {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) this.paint(x, y, f, a);
  }

  line(x0: number, y0: number, x1: number, y1: number, f: Fill, a = 1): void {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.paint(x0, y0, f, a);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  /** 다각형 채우기 (픽셀 중심 기준). */
  poly(pts: readonly Pt[], f: Fill, a = 1): void {
    const ys = pts.map((p) => p[1]);
    const y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y <= y1; y++) {
      const cy = y + 0.5;
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= cy && by > cy) || (by <= cy && ay > cy)) xs.push(ax + ((cy - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) this.paint(x, y, f, a);
      }
    }
  }

  /** 타원 채우기. cx, cy는 실수 가능 (픽셀 중심 기준). */
  ellipse(cx: number, cy: number, rx: number, ry: number, f: Fill, a = 1): void {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.paint(x, y, f, a);
      }
    }
  }

  blit(src: Canvas, dx: number, dy: number, opacity = 1): void {
    for (let y = 0; y < src.h; y++) {
      for (let x = 0; x < src.w; x++) {
        const p = src.get(x, y);
        if (p[3] === 0) continue;
        this.px(x + dx, y + dy, [p[0], p[1], p[2]], (p[3] / 255) * opacity);
      }
    }
  }

  crop(x: number, y: number, w: number, h: number): Canvas {
    const c = new Canvas(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const p = this.get(x + i, y + j);
      c.put(i, j, [p[0], p[1], p[2]], p[3]);
    }
    return c;
  }

  clone(): Canvas {
    const c = new Canvas(this.w, this.h);
    c.d.set(this.d);
    return c;
  }

  /** 각 불투명 픽셀 색을 바꾼다. */
  map(fn: (c: C, x: number, y: number, a: number) => C | null): void {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const p = this.get(x, y);
      if (p[3] === 0) continue;
      const n = fn([p[0], p[1], p[2]], x, y, p[3]);
      if (n) this.put(x, y, n, p[3]);
      else this.erase(x, y);
    }
  }

  /** 불투명 영역의 경계 상자. */
  bounds(): { x: number; y: number; w: number; h: number } | null {
    let x0 = this.w, y0 = this.h, x1 = -1, y1 = -1;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.alpha(x, y) > 0) {
        if (x < x0) x0 = x;
        if (y < y0) y0 = y;
        if (x > x1) x1 = x;
        if (y > y1) y1 = y;
      }
    }
    return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  /** 정수 배율 확대 (미리보기용). */
  scaled(k: number): Canvas {
    const c = new Canvas(this.w * k, this.h * k);
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
      const p = this.get(Math.floor(x / k), Math.floor(y / k));
      c.put(x, y, [p[0], p[1], p[2]], p[3]);
    }
    return c;
  }

  save(path: string): void {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, encodePNG(this.w, this.h, this.d));
  }
}

/** 프레임들을 가로로 이어 붙인 스트립을 만든다. */
export function strip(frames: Canvas[]): Canvas {
  const w = frames[0].w, h = frames[0].h;
  const out = new Canvas(w * frames.length, h);
  frames.forEach((f, i) => out.blit(f, i * w, 0));
  return out;
}
