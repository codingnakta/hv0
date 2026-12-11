// HUMAN VALUE 스프라이트 빌드:  node art/build.ts
//   art/out/            3D 레시피 물건 (PNG + manifest.json), 모아 보기 sheet.png
//   art/out/characters/ 손으로 찍은 캐릭터: <key>.png(시트), <key>.json(시트 설명),
//                       <key>-sheet.png(낮/밤 모아 보기), <key>-preview.html(움직임 미리 보기)
import { readFileSync, writeFileSync } from 'node:fs';
import { usePalette, buildSprites, contactSheet, fromGrid, scaleNearest, blit, Img } from '../tools/pixel-kit/src/index.ts';
import { hexToRgb, multiply } from '../tools/pixel-kit/src/image.ts';
import { HV } from './palette.ts';
import { RECIPES } from './recipes/index.ts';
import { CHARACTERS } from './characters/index.ts';

usePalette(HV);
const out = 'art/out';

if (RECIPES.length) {
  const manifest = buildSprites(RECIPES, { outDir: out, log: true });
  contactSheet(manifest, out, `${out}/sheet.png`, { night: true, scale: 4, background: '#878a92' });
  console.log(`objects -> ${out}/sheet.png`);
}

// 캐릭터: 방향별 프레임을 시트 한 장으로(가로: 프레임, 세로: 방향) 저장하고, 설명 JSON과
// 낮/밤 모아 보기, 움직임을 보는 미리 보기 HTML을 만든다.
for (const c of CHARACTERS) {
  const dirs = Object.keys(c.frames);
  const grids = dirs.map((d) => c.frames[d].map((rows) => fromGrid(rows, c.legend)));
  const fw = Math.max(...grids.flat().map((i) => i.w)), fh = Math.max(...grids.flat().map((i) => i.h));
  const nf = Math.max(...grids.map((g) => g.length));
  const sheet = new Img(fw * nf, fh * dirs.length);
  grids.forEach((frames, row) => frames.forEach((img, col) => blit(sheet, img, col * fw, row * fh)));
  const dir = `${out}/characters`;
  sheet.save(`${dir}/${c.key}.png`);
  const meta = { image: `${c.key}.png`, frame: [fw, fh], frames: nf, directions: dirs, cycle: c.cycle };
  writeFileSync(`${dir}/${c.key}.json`, JSON.stringify(meta, null, 2));
  console.log(`${c.key.padEnd(20)} ${dirs.length} directions x ${nf} frames, ${fw}x${fh}`);

  // 낮/밤 모아 보기
  const pad = 4, cw = fw + pad * 2, ch = fh + pad * 2;
  const look = new Img(cw * nf * dirs.length, ch * 2);
  const day = hexToRgb('#878a92'), night = hexToRgb('#1c2238');
  for (let y = 0; y < look.h; y++) for (let x = 0; x < look.w; x++) look.set(x, y, y < ch ? day : night);
  grids.flat().forEach((img, n) => {
    blit(look, img, n * cw + pad, pad);
    const dark = new Img(img.w, img.h);
    dark.data.set(img.data);
    multiply(dark, [0.37, 0.41, 0.63]); // pixel-kit 모아 보기와 같은 밤 색
    blit(look, dark, n * cw + pad, ch + pad);
  });
  scaleNearest(look, 6).save(`${dir}/${c.key}-sheet.png`);

  // 움직임 미리 보기: 방향마다 프레임을 번갈아 보여 주고, 마지막 칸은 네 방향을 돌아본다.
  const b64 = readFileSync(`${dir}/${c.key}.png`).toString('base64');
  writeFileSync(`${dir}/${c.key}-preview.html`, previewHtml(c.key, b64, fw, fh, c.cycle, dirs));
}
console.log(`characters -> ${out}/characters/`);

function previewHtml(key: string, b64: string, fw: number, fh: number, cycle: number[], dirs: string[]): string {
  const Z = 8;
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>${key} 움직임 미리 보기</title>
<style>
  body { margin: 0; padding: 24px; background: #878a92; font: 14px/1.4 system-ui, sans-serif; color: #1b1f2a; }
  h1 { font-size: 16px; margin: 0 0 16px; }
  .row { display: flex; flex-wrap: wrap; gap: 24px; }
  figure { margin: 0; text-align: center; }
  canvas { image-rendering: pixelated; background: #9aa0aa; border-radius: 4px; display: block; }
  figcaption { margin-top: 6px; }
  .night canvas { background: #1c2238; }
  label { display: inline-flex; gap: 6px; align-items: center; margin: 0 0 16px; }
</style></head><body>
<h1>${key}: 방향별 움직임 (${fw}×${fh}px, ${Z}배)</h1>
<label><input type="checkbox" id="night"> 밤 배경</label>
<div class="row" id="row"></div>
<script>
const dirs = ${JSON.stringify(dirs)}, fw = ${fw}, fh = ${fh}, cycle = ${JSON.stringify(cycle)}, Z = ${Z};
const names = { front: '앞', back: '뒤', left: '왼쪽', right: '오른쪽' };
const img = new Image();
img.src = 'data:image/png;base64,${b64}';
const row = document.getElementById('row');
const views = [...dirs.map((d, i) => ({ label: names[d] ?? d, pick: (t) => [i, cycle[t % cycle.length]] })),
  { label: '돌아보기', pick: (t) => [[0, 1, 3, 2][Math.floor(t / 8) % 4], cycle[t % cycle.length]] }];
const cans = views.map((v) => {
  const f = document.createElement('figure');
  const c = document.createElement('canvas'); c.width = fw * Z; c.height = fh * Z;
  const cap = document.createElement('figcaption'); cap.textContent = v.label;
  f.append(c, cap); row.append(f);
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  return [c, x];
});
document.getElementById('night').onchange = (e) => document.body.classList.toggle('night', e.target.checked);
let t = 0;
function draw() {
  views.forEach((v, k) => {
    const [d, f] = v.pick(t), [c, x] = cans[k];
    x.clearRect(0, 0, c.width, c.height);
    x.drawImage(img, f * fw, d * fh, fw, fh, 0, 0, fw * Z, fh * Z);
  });
  t++;
}
img.onload = () => { draw(); setInterval(draw, 250); };
</script></body></html>
`;
}
