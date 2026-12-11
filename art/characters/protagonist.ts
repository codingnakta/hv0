// 주인공: 휠체어에 앉은 2등신 도트 캐릭터. 한 칸씩 손으로 찍는다(pixel-kit fromGrid).
// 한 프레임은 24x24px. 방향마다 2프레임: 0은 기본, 1은 바퀴가 한 칸 굴러가고 손이 바퀴를 민다.
// 오른쪽은 왼쪽을 좌우로 뒤집고, 머리카락의 밝은 면/그늘을 바꿔서 빛이 늘 왼쪽 위에서 오게 한다.
import { HV } from '../palette.ts';

const r = HV.ramps;
export const LEGEND: Record<string, string> = {
  o: r.pants[0],                                           // 외곽선
  L: r.hair[4], H: r.hair[3], h: r.hair[2],                 // 머리카락: 밝음, 기본, 그늘
  S: r.skin[3], s: r.skin[2],                               // 피부, 그늘
  e: r.eye[0],                                              // 눈
  W: r.hoodie[4], G: r.hoodie[3], g: r.hoodie[2],           // 후드티: 끈, 기본, 그늘
  P: r.pants[3], p: r.pants[2],                             // 바지
  B: r.shoe[2],                                             // 신발
  T: r.tire[2], t: r.tire[4],                               // 바퀴, 바퀴 윤기
  M: r.metal[3], m: r.metal[2],                             // 휠체어 금속
  K: r.seat[2],                                             // 휠체어 등받이·방석
};

/** 좌우로 뒤집고 글자를 바꾼다(밝은 면과 그늘을 맞바꿀 때). */
export function mirror(rows: string[], swap: Record<string, string> = {}): string[] {
  return rows.map((row) => [...row].reverse().map((c) => swap[c] ?? c).join(''));
}

const FRONT = [
  [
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
    '..oTtoGGGGWGGWGGGgotTo..',
    '..oTToGoGGGGGGGGogoTTo..',
    '..oTtoSoPPPPPPPPoSotTo..',
    '..oTTooPPPPPPPPppooTTo..',
    '..oTto.oPpo..oPpo.otTo..',
    '..oTTo.oBBo..oBBo.oTTo..',
    '...oo.omMMMMMMMMmo.oo...',
    '......oooooooooooo......',
  ],
  [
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
    '..oTtoSoGGGGGGGGoSotTo..',
    '..oTToGoPPPPPPPPogoTTo..',
    '..oTtooPPPPPPPPppootTo..',
    '..oTTo.oPpo..oPpo.oTTo..',
    '..oTto.oBBo..oBBo.otTo..',
    '...oo.omMMMMMMMMmo.oo...',
    '......oooooooooooo......',
  ],
];

const BACK = [
  [
    '.........oo.............',
    '.........oHo............',
    '..........oHo...........',
    '.......ooooHooooo.......',
    '.....ooHHHHHHHhhhoo.....',
    '....oLHHHHHHHHHHHhho....',
    '...oLLHHHHHHHHHHHHHho...',
    '...oLLHHHHHHHHHHHHHHo...',
    '...oLLHHHHHHHHHHHHHHo...',
    '...oLLLHHHHHHHHHHHHHo...',
    '...oLLLHHHHHHHHHHLHHo...',
    '...oLLLHHHHHHHHHHLHHo...',
    '...oLHLHHHHHHHHHHLHHo...',
    '...oLLooHHHHHHHHooLHo...',
    '....ooooooSSSSoooooo....',
    '...oo.oGGgggggGGgo.oo...',
    '..oTtoGGGGGgGGGGGgotTo..',
    '..oTToomMMMMMMMMmooTTo..',
    '..oTtoSmKKKKKKKKmSotTo..',
    '..oTToomKKKKKKKKmooTTo..',
    '..oTto.omKKKKKKmo.otTo..',
    '..oTTo.oommmmmmoo.oTTo..',
    '...oo..............oo...',
    '........................',
  ],
  [
    '.........oo.............',
    '.........oHo............',
    '..........oHo...........',
    '.......ooooHooooo.......',
    '.....ooHHHHHHHhhhoo.....',
    '....oLHHHHHHHHHHHhho....',
    '...oLLHHHHHHHHHHHHHho...',
    '...oLLHHHHHHHHHHHHHHo...',
    '...oLLHHHHHHHHHHHHHHo...',
    '...oLLLHHHHHHHHHHHHHo...',
    '...oLLLHHHHHHHHHHLHHo...',
    '...oLLLHHHHHHHHHHLHHo...',
    '...oLHLHHHHHHHHHHLHHo...',
    '...oLLooHHHHHHHHooLHo...',
    '....ooooooSSSSoooooo....',
    '...oo.oGGgggggGGgo.oo...',
    '..oTToGGGGGgGGGGGgoTTo..',
    '..oTtoSmMMMMMMMMmSotTo..',
    '..oTToomKKKKKKKKmooTTo..',
    '..oTtoomKKKKKKKKmootTo..',
    '..oTTo.omKKKKKKmo.oTTo..',
    '..oTto.oommmmmmoo.otTo..',
    '...oo..............oo...',
    '........................',
  ],
];

const LEFT = [
  [
    '..........oo............',
    '...........oHo..........',
    '............oHo.........',
    '........ooooHoooo.......',
    '......ooLLHHHHHHoo......',
    '.....oLLHHHHHHHHhho.....',
    '....oLHHHHHHHHHHhhho....',
    '....oHHHHHHHHHHHhhho....',
    '....oSSHSHHHHHHHhhho....',
    '....oSSSSHHHHHHHhhho....',
    '....oSeSSHhHHHHHhhho....',
    '....oSeSSHhHHHHHhhho....',
    '....oSSSSHhHHHHHhhho....',
    '....ooSSsoHhHHHHhhooo...',
    '.....oooosssoooooomTo...',
    '......oWGGggSoooo.mo....',
    '....oooWGGGoTtttTo.o....',
    '...oPPPPPPoTtmmmTTo.....',
    '...oppppppoTmmMmmTo.....',
    '..oPpKKKKKoTMMMMMTo.....',
    '.ooPpomooooTmmMmmTo.....',
    'oBBBBomo..oTTmmmTTo.....',
    'oMMMMMMo...oTTTTTo......',
    '.oooooo.....ooooo.......',
  ],
  [
    '..........oo............',
    '...........oHo..........',
    '............oHo.........',
    '........ooooHoooo.......',
    '......ooLLHHHHHHoo......',
    '.....oLLHHHHHHHHhho.....',
    '....oLHHHHHHHHHHhhho....',
    '....oHHHHHHHHHHHhhho....',
    '....oSSHSHHHHHHHhhho....',
    '....oSSSSHHHHHHHhhho....',
    '....oSeSSHhHHHHHhhho....',
    '....oSeSSHhHHHHHhhho....',
    '....oSSSSHhHHHHHhhho....',
    '....ooSSsoHhHHHHhhooo...',
    '.....oooosssoooooomTo...',
    '......oWGGgGooooo.mo....',
    '....oooWGGgoTtttTo.o....',
    '...oPPPPPPSTMmmmMTo.....',
    '...oppppppoTmMmMmTo.....',
    '..oPpKKKKKoTmmMmmTo.....',
    '.ooPpomooooTmMmMmTo.....',
    'oBBBBomo..oTMmmmMTo.....',
    'oMMMMMMo...oTTTTTo......',
    '.oooooo.....ooooo.......',
  ],
];

const RIGHT = LEFT.map((rows) => mirror(rows, { L: 'h', h: 'L' }));

/** 방향별 프레임. 시트에서는 이 순서로 한 줄씩 놓인다. */
export const FRAMES: Record<'front' | 'left' | 'right' | 'back', string[][]> = {
  front: FRONT, left: LEFT, right: RIGHT, back: BACK,
};

/** 재생 순서: 바퀴를 한 번 밀고 돌아온다. */
export const CYCLE = [0, 1];
