// 주인공: 휠체어에 앉은 2등신 캐릭터. 두 손은 무릎 위에. 네 방향은 맨 아래 protagonist().
// 바닥 1x1칸(16단위), 앞면은 +Y(화면 왼쪽 아래). 단위는 월드 단위, z는 위쪽.
import {
  box, capsule, part, sphere, subtract,
  rotatePoint, toScreen,
  type MatFn, type Part, type Shape,
} from '../../tools/pixel-kit/src/iso.ts';
import type { ObjectRecipe } from '../../tools/pixel-kit/src/recipe.ts';
import { turned } from '../../tools/pixel-kit/src/build.ts';

/** 축이 X 방향인 원판(휠체어 바퀴). */
function wheelX(cx: number, cy: number, cz: number, r: number, halfT: number): Shape {
  return {
    f: (x, y, z) => Math.max(Math.hypot(y - cy, z - cz) - r, Math.abs(x - cx) - halfT),
    bbox: [[cx - halfT, cy - r, cz - r], [cx + halfT, cy + r, cz + r]],
  };
}

/** 가로 반지름 a, 세로 반지름 c인 타원체. */
function ellipsoid(cx: number, cy: number, cz: number, a: number, c: number): Shape {
  return {
    f: (x, y, z) => (Math.hypot((x - cx) / a, (y - cy) / a, (z - cz) / c) - 1) * Math.min(a, c),
    bbox: [[cx - a, cy - a, cz - c], [cx + a, cy + a, cz + c]],
  };
}

const CX = 8;
// 머리 중심과 반지름
const HX = CX, HY = 7.2, HZ = 20.2, HR = 5.2;
/** 머리 크기 비율(처음 잡은 반지름 6.2 기준). 머리카락 두께를 머리 크기에 맞춘다. */
const K = HR / 6.2;
type V = [number, number, number];
const norm = (v: V): V => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * view: 이 모형을 몇 번 돌려서 뽑는지(turned의 q). 눈을 화면 픽셀 기준으로 찍을 때 쓴다.
 *
 * 머리. 몸은 정면(+Y)을 보고, 고개만 옆(turn: +1이면 +X, -1이면 -X)과 위로 조금 돌린다.
 * 카메라는 +X+Y 쪽에 있어서, 고개를 카메라 쪽으로 돌려야 두 눈이 다 보인다.
 */
function headParts(turn: 1 | -1, view: 0 | 1 | 2 | 3): Part[] {
  const F = norm([0.55 * turn, 0.85, 0.3]);
  const R = norm(cross(F, [0, 0, 1]));  // 얼굴 기준 가로
  const U = cross(R, F);                 // 얼굴 기준 위쪽
  /** 머리 중심 기준 좌표: u 가로, v 세로(위 +), f 얼굴 방향 성분. 모두 반지름 1 기준. */
  const faceCoords = (x: number, y: number, z: number) => {
    const d: V = [(x - HX) / HR, (y - HY) / HR, (z - HZ) / HR];
    return { u: dot(d, R), v: dot(d, U), f: dot(d, F) };
  };
  /** 얼굴 좌표(u, v, f)를 월드 좌표로. */
  const at = (u: number, v: number, f: number): V => [
    HX + HR * (u * R[0] + v * U[0] + f * F[0]),
    HY + HR * (u * R[1] + v * U[1] + f * F[1]),
    HZ + HR * (u * R[2] + v * U[2] + f * F[2]),
  ];
  /** 0~1 삼각파: 정수에서 1, 반에서 0. 앞머리 가닥 끝을 뾰족하게 만든다. */
  const tri = (t: number) => Math.abs(t - Math.floor(t) - 0.5) * 2;
  /** 얼굴이 드러나는 영역 안이면 음수. 앞머리는 가르마가 한쪽으로 치우친 뾰족한 가닥들. */
  const faceOpening = (x: number, y: number, z: number) => {
    const { u, v, f } = faceCoords(x, y, z);
    const fringe = 0.1 + 0.2 * tri((u + 0.18) * 3.4) + (u < -0.18 ? 0.06 : 0);
    return Math.max(0.2 - f, v - fringe, Math.abs(u) - 0.8) * HR;
  };
  // 눈은 구 표면이 아니라 화면 픽셀로 찍는다. 비스듬한 구에 그리면 두 눈이 서로 다르게
  // 찌그러지기 때문이다. 두 눈 모두 가로 1px, 세로 2px, 같은 줄.
  const screen = (p: V) => {
    const [x, y] = rotatePoint(p[0], p[1], view, 16, 16);
    return toScreen(x, y, p[2]);
  };
  const eyeAt = (s: number) => screen(at(s * 0.34, -0.12, Math.sqrt(1 - 0.34 ** 2 - 0.12 ** 2)));
  const [eL, eR] = [eyeAt(-1), eyeAt(1)];
  const eyeCols = [Math.floor(eL[0]), Math.floor(eR[0])];
  const eyeTop = Math.round((eL[1] + eR[1]) / 2) - 1;
  const faceMat: MatFn = (p) => {
    if (faceCoords(p[0], p[1], p[2]).f > 0.5) {
      const [sx, sy] = screen(p);
      const col = Math.floor(sx), row = Math.floor(sy);
      if (eyeCols.includes(col) && (row === eyeTop || row === eyeTop + 1)) return 'eye';
    }
    // 얼굴은 한 단계 밝게 칠해 턱 밑이 어둡게 뭉개지지 않게 한다
    return { m: 'skin', shift: 1 };
  };
  /** 머리카락: 정수리 아래쪽 비스듬한 면에 윤기 띠(한 단계 밝게). */
  const hairMat: MatFn = (_p, n) => {
    const shine = n[2] > 0.42 && n[2] < 0.68 && n[1] - n[0] > -0.1;
    return shine ? { m: 'hair', shift: 1 } : 'hair';
  };
  /** 점 여러 개를 잇는 가닥(캡슐 사슬). 반지름은 끝으로 갈수록 가늘어진다. */
  const strand = (pts: V[], r0: number, r1: number): Part[] =>
    pts.slice(1).map((b, i) => {
      const r = r0 + (r1 - r0) * (i / Math.max(1, pts.length - 2));
      return part(capsule(pts[i], b, r), hairMat);
    });

  const parts: Part[] = [
    // 피부 구 위에 얼굴 자리만 뚫린 머리카락 껍데기를 씌운다
    part(sphere(HX, HY, HZ, HR), faceMat),
    part(subtract(ellipsoid(HX, HY - 0.3 * K, HZ + 0.2 * K, HR + 0.7 * K, HR + 0.2 * K), faceOpening), hairMat, { dither: true }),
  ];
  // 옆머리: 볼 옆으로 턱까지 내려와 끝이 안쪽으로 말리는 단발
  for (const s of [-1, 1]) {
    parts.push(...strand([at(s * 0.82, 0.25, 0.3), at(s * 0.98, -0.4, 0.25), at(s * 0.84, -0.9, 0.42)], 1.6 * K, 1.0 * K));
  }
  // 뒷머리: 목덜미에서 바깥으로 살짝 뻗친다
  for (const u of [-0.5, 0, 0.5]) {
    parts.push(...strand([at(u, -0.35, -0.75), at(u * 1.3, -0.8, -0.95)], 1.3 * K, 1.3 * K));
  }
  // 바보털: 정수리에서 한 가닥 솟아 앞으로 휜다
  parts.push(...strand([at(0, 0.95, -0.15), at(0.05, 1.55, -0.05), at(0.3, 1.75, 0.25), at(0.6, 1.6, 0.45)], 0.95, 0.75));
  return parts;
}

function protagonistModel(turn: 1 | -1, view: 0 | 1 | 2 | 3): ObjectRecipe {
  const parts: Part[] = [];

  // ---- 휠체어
  const wheelMat: MatFn = (p) => {
    const d = Math.hypot(p[1] - 6.4, p[2] - 5.4);
    if (d > 4.1) return 'tire';
    if (d < 1.2 || d > 3.4) return 'metal';             // 바퀴 축, 테
    return { m: 'metal', shift: -1 };
  };
  parts.push(part(wheelX(2.6, 6.4, 5.4, 5.4, 0.6), wheelMat));
  parts.push(part(wheelX(13.4, 6.4, 5.4, 5.4, 0.6), wheelMat));
  parts.push(part(box(3.4, 4.4, 7, 12.6, 12.4, 8.4), 'seat'));                 // 방석
  parts.push(part(box(3.6, 3.4, 8, 12.4, 4.6, 17), 'seat'));                   // 등받이
  for (const x of [3.8, 12.2]) {
    parts.push(part(capsule([x, 3.6, 8], [x, 3.0, 17.6], 0.55), 'metal'));     // 손잡이 기둥
    parts.push(part(capsule([x, 3.0, 17.6], [x, 1.4, 17.6], 0.7), 'tire'));    // 손잡이
    parts.push(part(capsule([x, 12, 7.2], [x, 14, 2.2], 0.5), 'metal'));       // 앞 다리
    parts.push(part(sphere(x, 13.8, 1.1, 1.1), 'tire', { dither: true }));      // 앞바퀴
  }
  parts.push(part(box(5, 13.2, 1.6, 11, 15.4, 2.4), 'metal'));                 // 발판

  // ---- 몸
  parts.push(part(capsule([CX, 6.6, 9.8], [CX, 6.8, 14.2], 3.4), 'hoodie'));   // 몸통(후드티)
  parts.push(part(capsule([CX - 3.2, 6.4, 15.2], [CX + 3.2, 6.4, 15.2], 1.4), 'hoodie')); // 어깨
  for (const x of [CX - 2, CX + 2]) {
    parts.push(part(capsule([x, 7, 9.6], [x, 12.4, 9.6], 1.9), 'pants'));      // 허벅지
    parts.push(part(capsule([x, 12.6, 9], [x, 13.4, 3.6], 1.5), 'pants'));     // 정강이
    parts.push(part(capsule([x, 13.6, 3.0], [x, 15, 3.0], 1.4), 'shoe'));      // 신발
  }
  // 팔: 어깨에서 내려와 두 손을 허벅지 위에 얹는다
  for (const s of [-1, 1]) {
    parts.push(part(capsule([CX + s * 4.2, 6.6, 14.6], [CX + s * 3.8, 9.4, 11.6], 1.3), 'hoodie'));
    parts.push(part(capsule([CX + s * 3.8, 9.4, 11.6], [CX + s * 2.8, 10.8, 11.8], 1.1), 'hoodie'));
    parts.push(part(sphere(CX + s * 2.4, 11.4, 11.8, 1.15), 'skin'));          // 손
  }

  // ---- 머리
  parts.push(...headParts(turn, view));

  return { key: 'protagonist', footprint: [1, 1], parts };
}

/**
 * 네 방향: protagonist(왼쪽 아래를 봄), @1(왼쪽 위), @2(오른쪽 위), @3(오른쪽 아래).
 * 앞을 보는 두 방향(기본, @3)은 고개를 각각 카메라 쪽으로 돌린 모형에서 뽑는다.
 * 이미지를 좌우로 뒤집지 않으므로 빛은 모든 방향에서 왼쪽 위로 같다.
 */
export function protagonist(): ObjectRecipe[] {
  const a = protagonistModel(1, 0);
  return [a, turned(protagonistModel(1, 1), 1), turned(protagonistModel(1, 2), 2), turned(protagonistModel(-1, 3), 3)];
}
