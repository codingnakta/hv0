import { describe, expect, it } from 'vitest';
import { ScenarioRunner } from '../src/scenario/runner';
import { createGameStore } from '../src/state/store';
import { FakeStage, FakeUi, scene } from './helpers';

async function playThrough(typed = '  하늘 ') {
  const store = createGameStore();
  const stage = new FakeStage();
  const ui = new FakeUi(typed);
  await new ScenarioRunner(scene, stage, ui, store).run();
  return { store, stage, ui, s: store.getState() };
}

describe('시나리오 실행', () => {
  it('끝까지 진행하면 조작이 켜지고 목표가 뜨며 장면이 끝난다', async () => {
    const { s } = await playThrough();
    expect(s.controlEnabled).toBe(true);
    expect(s.objective).toBe('목표: 아침을 먹으러 가기');
    expect(s.sceneComplete).toBe(true);
    expect(s.cutscene).toMatchObject({ cut: 'CUT05', running: false });
    expect(s.ui.moveHint).toBe(true);
  });

  it('이름은 정리해서 저장하고 대사에 넣는다', async () => {
    const { s, ui } = await playThrough('  하늘 ');
    expect(ui.asked).toEqual(['당신의 이름은 무엇인가요?']);
    expect(s.playerName).toBe('하늘');
    expect(ui.said.some((l) => l.text === '하늘~ 엄마 얼굴 좀 보자.')).toBe(true);
    expect(ui.said.every((l) => !l.text.includes('{PLAYER_NAME}'))).toBe(true);
  });

  it('공백만 입력된 이름은 받아들이지 않는다', async () => {
    await expect(playThrough('   ')).rejects.toThrow();
  });

  it('이름 입력은 CUT02에서, 첫 이름 대사 바로 앞에 나온다', async () => {
    const idxName = scene.ops.findIndex((o) => o.op === 'nameInput');
    const idxCut2 = scene.ops.findIndex((o) => o.op === 'cut' && o.id === 'CUT02');
    const idxLine = scene.ops.findIndex((o) => o.op === 'say' && o.text.includes('{PLAYER_NAME}'));
    expect(idxCut2).toBeLessThan(idxName);
    expect(idxName).toBeLessThan(idxLine);
  });

  it('컷씬 동안에는 조작이 꺼져 있다', async () => {
    const store = createGameStore();
    const seen: boolean[] = [];
    const ui = new FakeUi('하늘');
    const say = ui.say.bind(ui);
    ui.say = async (who, text) => { seen.push(store.getState().controlEnabled); return say(who, text); };
    await new ScenarioRunner(scene, new FakeStage(), ui, store).run();
    expect(seen.length).toBe(86);
    expect(seen.every((v) => v === false)).toBe(true);
  });

  it('하나는 방을 나가고 아이는 바닥에 서서 끝난다', async () => {
    const { stage } = await playThrough();
    const tail = stage.log.slice(-12).join('\n');
    expect(tail).toContain('hide hana');
    expect(tail).toContain('object blanket thrown');
    expect(stage.pos.child).toEqual([118, 118]);
  });

  it('프롤로그 보행은 성인 주인공의 can_walk 플래그를 바꾸지 않는다', async () => {
    const { s } = await playThrough();
    expect(s.branch.flags.can_walk).toBe(false);
  });
});
