// 확정 대사가 장면 데이터에 빠짐없이, 고쳐지지 않고, 순서대로 들어 있는지 확인한다.
import { describe, expect, it } from 'vitest';
import { flatOps, scene, scriptLines } from './helpers';

describe('SCN_PRO_01 대사', () => {
  const says = flatOps(scene.ops).flatMap((o) => (o.op === 'say' ? [{ who: o.who, text: o.text }] : []));
  const lines = scriptLines();

  it('확정 대본의 대사 86줄을 읽는다', () => {
    expect(lines).toHaveLength(86);
  });

  it('대사와 화자가 대본과 정확히 같은 순서로 일치한다', () => {
    expect(says).toEqual(lines);
  });

  it('대괄호 연출 지시는 대사로 나오지 않는다', () => {
    for (const s of says) expect(s.text).not.toMatch(/^\[|\]$/);
  });

  it('이름 입력 제목과 목표 문구가 대본과 같다', () => {
    const ops = flatOps(scene.ops);
    expect(ops.find((o) => o.op === 'nameInput')).toMatchObject({ title: '당신의 이름은 무엇인가요?' });
    expect(ops.find((o) => o.op === 'ui' && o.objective)).toMatchObject({ objective: '목표: 아침을 먹으러 가기' });
  });

  it('검은 화면에 날짜 2069년 4월 12일을 띄운 뒤 밝아진다', () => {
    const ops = flatOps(scene.ops);
    const card = ops.findIndex((o) => o.op === 'dateCard' && o.text === '2069년 4월 12일');
    const fadeIn = ops.findIndex((o) => o.op === 'fade' && o.to === 'in');
    expect(card).toBeGreaterThan(-1);
    expect(card).toBeLessThan(fadeIn);
  });

  it('장면 정보', () => {
    expect(scene).toMatchObject({ id: 'SCN_PRO_01', title: '좋은 아침', next: 'SCN_PRO_02' });
  });
});
