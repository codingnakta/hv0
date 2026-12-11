// HUMAN VALUE 팔레트 (초안). 색은 여기 모아 두고 필요하면 자유롭게 바꾸거나 늘린다.
// 캐릭터는 참고 도트처럼 밝고 또렷하게, 도시는 회색에 노란색 포인트.
// 램프는 어두움 -> 밝음 5색, 0번은 외곽선 색을 겸한다 (pixel-kit STYLE.md).
import type { Palette } from '../tools/pixel-kit/src/palette.ts';

export const HV: Palette = {
  name: 'hv',
  ramps: {
    skin: ['#5a2e2a', '#c98a66', '#e0a27a', '#f6c79e', '#ffe2c4'],
    hair: ['#3a2018', '#8c5634', '#a96f44', '#c48a5a', '#e0b07e'],
    eye: ['#1b1f2a', '#252a38', '#303646', '#3b4254', '#474f62'],
    hoodie: ['#2a2e3a', '#565e72', '#7d869b', '#a3abbd', '#dfe3ea'],
    pants: ['#1b1f2a', '#2a3450', '#3a4770', '#4e5d8c', '#7484b0'],
    shoe: ['#1e1a1c', '#3a2e2c', '#5c4640', '#7a6058', '#9a8078'],
    shirt: ['#1e3a52', '#2f6a96', '#4f97c9', '#7cc4ec', '#c2e8fa'],
    red: ['#3a1018', '#7a1e28', '#a82c34', '#e04a44', '#ff8a70'],
    yellow: ['#4a3010', '#8f6414', '#d8a21e', '#f4cc3c', '#fff0a0'],
    metal: ['#2a2e38', '#5c6472', '#8a93a3', '#b8c0cc', '#e0e5ec'],
    tire: ['#14161c', '#22252e', '#30343f', '#40465a', '#5a6178'],
    seat: ['#1e1c24', '#2e2a36', '#433d4e', '#585166', '#70688a'],
    concrete: ['#24252c', '#41434c', '#62656e', '#878a92', '#b0b2b8'],
  },
  materials: {
    skin: { ramp: 'skin' },
    hair: { ramp: 'hair' },
    eye: { ramp: 'eye' },
    hoodie: { ramp: 'hoodie' },
    pants: { ramp: 'pants' },
    shoe: { ramp: 'shoe' },
    metal: { ramp: 'metal' },
    tire: { ramp: 'tire' },
    seat: { ramp: 'seat' },
    concrete: { ramp: 'concrete' },
  },
  capMaterial: 'concrete',
  glowRamp: 'yellow',
};
