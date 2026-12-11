// 장면 데이터가 가리키는 자세·사물 상태·무대 좌표가 실제 에셋과 방 데이터에 있는지 확인한다.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import room from '../src/data/rooms/apartment_room.json';
import type { Op } from '../src/scenario/types';
import { flatOps, scene } from './helpers';

const manifest = JSON.parse(readFileSync(fileURLToPath(new URL('../public/assets/pro01/manifest.json', import.meta.url)), 'utf8'));
const names = (k: string): string[] => manifest.layers[k].names;
const ops = flatOps(scene.ops);

describe('장면 데이터와 에셋', () => {
  it('에셋은 240×135 원본을 8배로 그린다 (1920×1080)', () => {
    expect(manifest.size).toEqual([240, 135]);
    expect(manifest.scale).toBe(8);
  });

  it('모든 자세가 캐릭터 프레임에 있다', () => {
    for (const o of ops) {
      if (o.op === 'say' && o.pose) expect(names(o.who)).toContain(o.pose);
      if (o.op === 'pose' || o.op === 'show') expect(names(o.who)).toContain(o.pose);
    }
  });

  it('이불 상태가 모두 있다', () => {
    for (const o of ops) if (o.op === 'object' && o.id === 'blanket') expect(names('blanket')).toContain(o.state);
  });

  it('이름 붙은 무대 좌표가 모두 방 데이터에 있다', () => {
    const pts = new Set(Object.keys(room.stage));
    const refs = ops.flatMap((o: Op) => {
      if (o.op === 'move') return o.path.filter((p) => typeof p === 'string');
      if ((o.op === 'pose' || o.op === 'show') && typeof o.at === 'string') return [o.at];
      if (o.op === 'camera' && typeof o.center === 'string') return [o.center];
      return [];
    });
    for (const r of refs) expect(pts).toContain(r);
  });

  it('조작 시작 위치는 걸을 수 있는 곳이다', () => {
    const [x, y] = room.stage.childFloor;
    const w = room.walk;
    expect(x >= w.minX && x <= w.maxX && y >= w.minY && y <= w.maxY).toBe(true);
    expect(w.blocked.some((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1)).toBe(false);
  });
});
