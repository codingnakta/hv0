// HUMAN VALUE 스프라이트 빌드:  node art/build.ts
// 결과: art/out/ (스프라이트 PNG + manifest.json), art/out/sheet.png (낮/밤 모아 보기)
import { usePalette, buildSprites, contactSheet } from '../tools/pixel-kit/src/index.ts';
import { HV } from './palette.ts';
import { protagonist } from './recipes/protagonist.ts';

usePalette(HV);
const out = 'art/out';
const manifest = buildSprites([...protagonist()], { outDir: out, log: true });
contactSheet(manifest, out, `${out}/sheet.png`, {
  keys: Object.keys(manifest.objects),
  columns: 4,
  night: true,
  scale: 6,
  background: '#878a92',
});
console.log(`sheet -> ${out}/sheet.png`);
