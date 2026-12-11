import { describe, expect, it } from 'vitest';
import { cleanName, fillName, NAME_MAX, speakerLabel } from '../src/scenario/text';

describe('이름 처리', () => {
  it('앞뒤 공백을 지우고 연속 공백을 하나로 줄인다', () => {
    expect(cleanName('  하  늘 ')).toBe('하 늘');
  });
  it('공백만 있으면 받지 않는다', () => {
    expect(cleanName('')).toBeNull();
    expect(cleanName('   ')).toBeNull();
    expect(cleanName('　\t\n')).toBeNull();
  });
  it(`최대 ${NAME_MAX}자`, () => {
    expect(cleanName('가'.repeat(20))).toBe('가'.repeat(NAME_MAX));
  });
  it('{PLAYER_NAME}을 모두 바꾼다', () => {
    expect(fillName('{PLAYER_NAME}~ 엄마 얼굴 좀 보자.', '하늘')).toBe('하늘~ 엄마 얼굴 좀 보자.');
    expect(fillName('{PLAYER_NAME}, {PLAYER_NAME}', '별')).toBe('별, 별');
  });
  it('화자 이름: 하나는 엄마, 아이는 이름 입력 전 나', () => {
    expect(speakerLabel('hana', '하늘')).toBe('엄마');
    expect(speakerLabel('child', '')).toBe('나');
    expect(speakerLabel('child', '하늘')).toBe('하늘');
  });
});
