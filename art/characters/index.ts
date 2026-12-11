// 손으로 찍는 캐릭터 목록. 캐릭터마다 방향별 프레임을 가진다.
import { FRAMES as PROTAGONIST, LEGEND as PROTAGONIST_LEGEND } from './protagonist.ts';

export interface CharacterSprite {
  key: string;
  /** 방향 이름 -> 프레임들(각 프레임은 같은 크기의 격자). */
  frames: Record<string, string[][]>;
  legend: Record<string, string>;
}

export const CHARACTERS: CharacterSprite[] = [
  { key: 'protagonist', frames: PROTAGONIST, legend: PROTAGONIST_LEGEND },
];
