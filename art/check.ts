// 픽셀 규칙 검사:  node art/check.ts   (node art/build.ts 다음에)
// 모든 픽셀이 완전 불투명이거나 완전 투명이고, 색은 팔레트 안에 있어야 한다.
// 대상: 3D 레시피 물건의 본체 레이어, 손으로 찍은 캐릭터 시트.
// 팔레트는 자유롭게 바꿔도 된다. 이 검사는 쓴 색이 팔레트 파일에 모여 있는지만 본다.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { decodePNG } from '../tools/pixel-kit/src/index.ts';
import { hexToRgb } from '../tools/pixel-kit/src/image.ts';
import type { Manifest } from '../tools/pixel-kit/src/build.ts';
import { HV } from './palette.ts';

const out = 'art/out';
const allowed = new Set(Object.values(HV.ramps).flat().map((h) => hexToRgb(h).join(',')));
const files: string[] = [];
if (existsSync(`${out}/manifest.json`)) {
  const m: Manifest = JSON.parse(readFileSync(`${out}/manifest.json`, 'utf8'));
  for (const e of Object.values(m.objects)) files.push(`${out}/${e.base.file}`);
}
if (existsSync(`${out}/characters`)) {
  // 시트 설명 JSON이 가리키는 캐릭터 시트만 검사한다(모아 보기 그림에는 배경색이 있다).
  for (const f of readdirSync(`${out}/characters`)) {
    if (f.endsWith('.json')) files.push(`${out}/characters/${JSON.parse(readFileSync(`${out}/characters/${f}`, 'utf8')).image}`);
  }
}
let bad = 0;
for (const file of files) {
  const img = decodePNG(readFileSync(file));
  for (let k = 0; k < img.w * img.h; k++) {
    const a = img.data[k * 4 + 3];
    const c = `${img.data[k * 4]},${img.data[k * 4 + 1]},${img.data[k * 4 + 2]}`;
    if (a !== 0 && a !== 255) { bad++; console.error(`${file}: 반투명 픽셀`); break; }
    if (a && !allowed.has(c)) { bad++; console.error(`${file}: 팔레트 밖 색 ${c}`); break; }
  }
}
console.log(bad ? `실패 ${bad}건` : `통과: ${files.length}장`);
process.exit(bad ? 1 : 0);
