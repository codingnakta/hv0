// 주인공(정면): 휠체어에 앉은 2등신 도트 캐릭터. 한 칸씩 손으로 찍는다(pixel-kit fromGrid).
// 색은 모두 art/palette.ts의 램프에서 고른다. 외곽선은 한 색(pants 램프 0번).
import { HV } from '../palette.ts';

const r = HV.ramps;
export const LEGEND: Record<string, string> = {
  o: r.pants[0],                                           // 외곽선
  L: r.hair[4], H: r.hair[3], h: r.hair[2],                 // 머리카락: 밝음, 기본, 그늘
  S: r.skin[3], s: r.skin[2],                               // 피부, 그늘
  e: r.eye[0],                                              // 눈
  W: r.hoodie[4], G: r.hoodie[3], g: r.hoodie[2],           // 후드티
  P: r.pants[3], p: r.pants[2],                             // 바지
  B: r.shoe[2],                                             // 신발
  T: r.tire[2], t: r.tire[4],                               // 바퀴, 바퀴 윤기
  M: r.metal[3], m: r.metal[2],                             // 휠체어 금속
};

export const FRONT = [
  '.............oo.........',
  '............oHo.........',
  '...........oHo..........',
  '.......oooooHoooo.......',
  '.....ooLLLHHHHHHHoo.....',
  '....oLLHHHHHHHHHHHho....',
  '...oLHHHHHHHHHHHHHhho...',
  '...oHHHHHHHHHHHHHHhho...',
  '...oHHHSHHSSSHSSHHhho...',
  '...oHHHSSSSSSSSSShhho...',
  '...oHHhSSeSSSSeSShhho...',
  '...oHHhSSeSSSSeSShhho...',
  '...oHHhSSSSSSSSSShHho...',
  '...oHhoosSSSSSSsoohho...',
  '....oooooossssoooooo....',
  '...oo.oGGgWggWgGGo.oo...',
  '..oTToGGGGWGGWGGGgoTTo..',
  '..oTtoGoGGGGGGGGogotTo..',
  '..oTtoSoPPPPPPPPoSotTo..',
  '..oTtooPPPPPPPPppootTo..',
  '..oTto.oPpo..oPpo.otTo..',
  '..oTTo.oBBo..oBBo.oTTo..',
  '...oo.omMMMMMMMMmo.oo...',
  '......oooooooooooo......',
];
