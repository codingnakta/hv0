// 손으로 찍는 캐릭터 목록. key가 파일 이름이 된다: art/out/characters/<key>.png
import { FRONT as PROTAGONIST_FRONT, LEGEND as PROTAGONIST_LEGEND } from './protagonist.ts';

export interface CharacterSprite { key: string; rows: string[]; legend: Record<string, string> }

export const CHARACTERS: CharacterSprite[] = [
  { key: 'protagonist', rows: PROTAGONIST_FRONT, legend: PROTAGONIST_LEGEND },
];
