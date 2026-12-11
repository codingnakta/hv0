// 픽셀 규칙 검사:  node art/check.ts   (node art/build.ts 다음에)
// 본체 레이어의 모든 픽셀이 완전 불투명이거나 완전 투명이고, 색은 팔레트 안에 있어야 한다.
import { readFileSync } from 'node:fs';
import { decodePNG } from '../tools/pixel-kit/src/index.ts';
import { hexToRgb } from '../tools/pixel-kit/src/image.ts';
import type { Manifest } from '../tools/pixel-kit/src/build.ts';
import { HV } from './palette.ts';

const out = 'art/out';
const m: Manifest = JSON.parse(readFileSync(`${out}/manifest.json`, 'utf8'));
const allowed = new Set(Object.values(HV.ramps).flat().map((h) => hexToRgb(h).join(',')));
let bad = 0;
for (const [key, e] of Object.entries(m.objects)) {
  const img = decodePNG(readFileSync(`${out}/${e.base.file}`));
  for (let k = 0; k < img.w * img.h; k++) {
    const a = img.data[k * 4 + 3];
    const c = `${img.data[k * 4]},${img.data[k * 4 + 1]},${img.data[k * 4 + 2]}`;
    if (a !== 0 && a !== 255) { bad++; console.error(`${key}: 반투명 픽셀`); break; }
    if (a && !allowed.has(c)) { bad++; console.error(`${key}: 팔레트 밖 색 ${c}`); break; }
  }
}
console.log(bad ? `실패 ${bad}건` : `통과: ${Object.keys(m.objects).length}장`);
process.exit(bad ? 1 : 0);
