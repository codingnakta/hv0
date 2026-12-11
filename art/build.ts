// HUMAN VALUE 스프라이트 빌드:  node art/build.ts
//   art/out/            3D 레시피 물건 (PNG + manifest.json), 모아 보기 sheet.png
//   art/out/characters/ 손으로 찍은 캐릭터 PNG, 모아 보기 characters-sheet.png (위: 낮, 아래: 밤)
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

// 캐릭터: 한 장씩 저장하고, 낮/밤 모아 보기를 만든다.
const imgs = CHARACTERS.map((c) => {
  const img = fromGrid(c.rows, c.legend);
  img.save(`${out}/characters/${c.key}.png`);
  console.log(`${c.key.padEnd(20)} ${img.w}x${img.h}`);
  return img;
});
if (imgs.length) {
  const pad = 4;
  const cw = Math.max(...imgs.map((i) => i.w)) + pad * 2, ch = Math.max(...imgs.map((i) => i.h)) + pad * 2;
  const sheet = new Img(cw * imgs.length, ch * 2);
  const day = hexToRgb('#878a92'), night = hexToRgb('#1c2238');
  for (let y = 0; y < sheet.h; y++) for (let x = 0; x < sheet.w; x++) sheet.set(x, y, y < ch ? day : night);
  imgs.forEach((img, n) => {
    const x = n * cw + Math.floor((cw - img.w) / 2), y = ch - pad - img.h;
    blit(sheet, img, x, y);
    const dark = new Img(img.w, img.h);
    dark.data.set(img.data);
    multiply(dark, [0.37, 0.41, 0.63]); // pixel-kit 모아 보기와 같은 밤 색
    blit(sheet, dark, x, y + ch);
  });
  scaleNearest(sheet, 8).save(`${out}/characters-sheet.png`);
  console.log(`characters -> ${out}/characters-sheet.png`);
}
