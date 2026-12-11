// SCN_PRO_01 그래픽 빌드: node art/scenes/pro01/build.ts [--preview]
// public/assets/pro01/ 아래에 레이어 PNG와 manifest.json을 만든다. 원본 240x135, 게임에서 8배.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { Canvas, strip } from '../../lib/paint.ts';
import { buildBlankets } from './blanket.ts';
import { lightGap, lightOpen } from './light.ts';
import { H, L, W } from './px.ts';
import { paintBack, paintCurtains, paintDoor, paintOutside, paintProps, paintShadows, paintTrees } from './room.ts';
import { CHILD_FRAME, HANA_FRAME, buildChild, buildHana, checkGrids } from './sprites.ts';

const OUT = new URL('../../../public/assets/pro01/', import.meta.url).pathname;
const SCRATCH = process.env.HV_PREVIEW_DIR ?? new URL('../../out/pro01/', import.meta.url).pathname;
const PREVIEW = process.argv.includes('--preview');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const bad = checkGrids();
if (bad.length) throw new Error(`격자 크기가 맞지 않는 프레임: ${bad.join(', ')}`);

type Entry = { file: string; x: number; y: number; frameW: number; frameH: number; frames: number; [k: string]: unknown };
const manifest: { size: [number, number]; scale: number; layers: Record<string, Entry>; [k: string]: unknown } = { size: [W, H], scale: 8, layers: {} };

/** 같은 영역을 잘라 프레임 스트립으로 저장한다. rect가 없으면 내용 경계로 자른다. */
function save(key: string, frames: Canvas[], rect?: { x: number; y: number; w: number; h: number }, extra: Record<string, unknown> = {}) {
  let r = rect;
  if (!r) {
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (const f of frames) {
      const b = f.bounds();
      if (!b) continue;
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
      x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h);
    }
    r = { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
  }
  strip(frames.map((f) => f.crop(r!.x, r!.y, r!.w, r!.h))).save(`${OUT}${key}.png`);
  manifest.layers[key] = { file: `${key}.png`, x: r.x, y: r.y, frameW: r.w, frameH: r.h, frames: frames.length, ...extra };
}

const back = paintBack();
paintShadows(back);
const props = paintProps();
save('room_back', [back], { x: 0, y: 0, w: W, h: H });
save('room_props', [props]);
save('door', [paintDoor(0), paintDoor(1), paintDoor(2)]);
save('outside', [paintOutside()]);
save('trees', [0, 1, 2, 3].map(paintTrees));

const CURTAIN_STEPS = [0, 0.15, 0.32, 0.5, 0.68, 0.85, 1];
const curtainFrames = [
  ...CURTAIN_STEPS.map((t) => paintCurtains(t, 0)),
  paintCurtains(0, 1), paintCurtains(0, 2),
  paintCurtains(1, 1), paintCurtains(1, 2),
];
save('curtains', curtainFrames, undefined, { openFrames: CURTAIN_STEPS.length, swayClosed: [0, 7, 0, 8], swayOpen: [6, 9, 6, 10] });

const gap = lightGap(), open = lightOpen();
save('light_gap', [gap.patch], { x: 0, y: 0, w: W, h: H });
save('light_open', [open.patch], { x: 0, y: 0, w: W, h: H });
save('shaft_gap', [gap.shaft], { x: 0, y: 0, w: W, h: H }, { dust: gap.dust });
save('shaft_open', [open.shaft], { x: 0, y: 0, w: W, h: H }, { dust: open.dust });

const child = buildChild(), hana = buildHana();
for (const [key, built, fr] of [['child', child, CHILD_FRAME], ['hana', hana, HANA_FRAME]] as const) {
  strip(built.frames).save(`${OUT}${key}.png`);
  manifest.layers[key] = { file: `${key}.png`, x: 0, y: 0, frameW: fr.w, frameH: fr.h, frames: built.frames.length, names: built.names };
}
const blankets = buildBlankets();
save('blanket', blankets.frames, undefined, { names: blankets.names });

manifest.room = L.id;
writeFileSync(`${OUT}manifest.json`, JSON.stringify(manifest));

if (PREVIEW) {
  // 레이어를 게임과 같은 순서로 합성해 확인용 장면을 만든다
  type RGB = [number, number, number];
  const screen = (pv: Canvas, lay: Canvas) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = lay.get(x, y);
      if (!p[3]) continue;
      const q = pv.get(x, y), a = p[3] / 255;
      pv.put(x, y, [0, 1, 2].map((i) => Math.round(255 - ((255 - q[i]) * (255 - p[i] * a)) / 255)) as RGB);
    }
  };
  const dim = (pv: Canvas) => pv.map((c) => [c[0] * 0.8, c[1] * 0.76, c[2] * 0.74].map(Math.round) as RGB);
  const st = L.stage as unknown as Record<string, [number, number]>;
  const pick = (set: { frames: Canvas[]; names: string[] }, n: string) => {
    const i = set.names.indexOf(n);
    if (i < 0) throw new Error(`프레임 없음: ${n}`);
    return set.frames[i];
  };
  const put = (pv: Canvas, set: { frames: Canvas[]; names: string[] }, n: string, at: [number, number]) => {
    const f = pick(set, n);
    pv.blit(f, Math.round(at[0] - f.w / 2), at[1] - f.h);
  };
  const bl = (n: string) => pick(blankets, n);
  const scene = (curtain: number, doorState: 0 | 1 | 2, lit: 'gap' | 'open', layers: (pv: Canvas) => void) => {
    const pv = paintOutside();
    pv.blit(paintTrees(0), 0, 0);
    pv.blit(back, 0, 0);
    pv.blit(paintDoor(doorState), 0, 0);
    pv.blit(curtainFrames[curtain], 0, 0);
    pv.blit(props, 0, 0);
    const li = lit === 'gap' ? gap : open;
    if (lit === 'gap') dim(pv);
    screen(pv, li.patch);
    layers(pv);
    screen(pv, li.shaft);
    return pv;
  };
  const shots: [string, Canvas][] = [
    ['wake', scene(0, 0, 'gap', (pv) => { put(pv, child, 'lie', st.childLie); pv.blit(bl('cover'), 0, 0); })],
    ['hide', scene(0, 2, 'gap', (pv) => { pv.blit(bl('over_head'), 0, 0); put(pv, hana, 'sit_talk', st.hanaSit); })],
    ['pat', scene(0, 2, 'gap', (pv) => { put(pv, child, 'lie_happy', st.childLie); pv.blit(bl('peek'), 0, 0); put(pv, hana, 'pat', st.hanaSit); })],
    ['promise', scene(0, 2, 'gap', (pv) => { put(pv, child, 'sit_reach', st.childSit); pv.blit(bl('lap'), 0, 0); put(pv, hana, 'reach', st.hanaSit); })],
    ['curtain', scene(6, 2, 'open', (pv) => { put(pv, child, 'sit_shield', st.childSit); pv.blit(bl('lap'), 0, 0); put(pv, hana, 'curtain_1', st.hanaWindow); })],
    ['end', scene(6, 2, 'open', (pv) => { pv.blit(bl('thrown'), 0, 0); put(pv, child, 'right_0', st.childFloor); put(pv, hana, 'right_1', st.hanaDoorFront); })],
  ];
  for (const [n, pv] of shots) pv.scaled(4).save(`${SCRATCH}/shot_${n}.png`);
}
console.log('SCN_PRO_01 그래픽 생성 완료:', Object.keys(manifest.layers).length, '개 레이어');
