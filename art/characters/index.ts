// 손으로 찍는 캐릭터 목록. 캐릭터마다 방향별 프레임과 재생 순서를 가진다.
import * as protagonist from './protagonist.ts';
import * as child from './protagonist_child.ts';

export interface CharacterSprite {
  key: string;
  /** 방향 이름 -> 프레임들(각 프레임은 같은 크기의 격자). */
  frames: Record<string, string[][]>;
  legend: Record<string, string>;
  /** 움직일 때 프레임을 보여 주는 순서. */
  cycle: number[];
}

export const CHARACTERS: CharacterSprite[] = [
  { key: 'protagonist', frames: protagonist.FRAMES, legend: protagonist.LEGEND, cycle: protagonist.CYCLE },
  { key: 'protagonist_child', frames: child.FRAMES, legend: child.LEGEND, cycle: child.CYCLE },
];
