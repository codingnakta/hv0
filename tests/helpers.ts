import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sceneJson from '../src/data/scenes/SCN_PRO_01.json';
import type { ActorId, Op, Point, Scene, Stage, Ui } from '../src/scenario/types';
import room from '../src/data/rooms/apartment_room.json';

export const scene = sceneJson as Scene;

/** 확정 대본에서 대사 줄만 뽑는다. 대괄호 연출 지시와 컷 제목, UI 문구는 제외. */
export function scriptLines(): { who: 'hana' | 'child'; text: string }[] {
  const raw = readFileSync(fileURLToPath(new URL('./fixtures/SCN_PRO_01.script.txt', import.meta.url)), 'utf8');
  return raw.split('\n').flatMap((l) => {
    const m = /^(하나|주인공): (.+)$/.exec(l.trim());
    return m ? [{ who: m[1] === '하나' ? 'hana' as const : 'child' as const, text: m[2] }] : [];
  });
}

export function flatOps(ops: Op[]): Op[] {
  return ops.flatMap((o) => (o.op === 'parallel' ? flatOps(o.ops) : [o]));
}

/** 즉시 끝나는 가짜 무대. 호출 기록을 남긴다. */
export class FakeStage implements Stage {
  log: string[] = [];
  pos: Partial<Record<ActorId, Point>> = {};
  pose(who: ActorId, pose: string, at?: Point) { this.log.push(`pose ${who} ${pose}`); if (at) this.pos[who] = at; }
  async move(who: ActorId, path: Point[]) { this.log.push(`move ${who}`); this.pos[who] = path[path.length - 1]; }
  show(who: ActorId, pose: string, at: Point) { this.log.push(`show ${who} ${pose}`); this.pos[who] = at; }
  hide(who: ActorId) { this.log.push(`hide ${who}`); }
  async object(id: string, state: number | string) { this.log.push(`object ${id} ${state}`); }
  async light(state: string) { this.log.push(`light ${state}`); }
  async fade(to: string) { this.log.push(`fade ${to}`); }
  async camera(zoom: number) { this.log.push(`camera ${zoom}`); }
  talking() {}
  async wait() {}
  resolvePoint(name: string): Point {
    const p = (room.stage as Record<string, number[]>)[name];
    if (!p) throw new Error(`no point ${name}`);
    return [p[0], p[1]];
  }
}

/** 대사를 기록하고 바로 넘기는 가짜 UI. 이름 입력에는 정해 둔 문자열을 넣는다. */
export class FakeUi implements Ui {
  said: { who: 'hana' | 'child'; text: string }[] = [];
  asked: string[] = [];
  constructor(private typed: string) {}
  async say(who: 'hana' | 'child', text: string) { this.said.push({ who, text }); }
  async nameInput(title: string) { this.asked.push(title); return this.typed; }
  async dateCard() {}
}
