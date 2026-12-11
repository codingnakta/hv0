// HUMAN VALUE 팔레트 (초안). 회색 도시에 노란색만 남는 화면을 목표로 한다.
// 램프는 어두움 -> 밝음 5색, 0번은 외곽선 색을 겸한다 (pixel-kit STYLE.md).
import type { Palette } from '../tools/pixel-kit/src/palette.ts';

export const HV: Palette = {
  name: 'hv',
  ramps: {
    skin: ['#3a2026', '#7a4a42', '#c08a6e', '#e8b994', '#f8dcc0'],
    hair: ['#100c14', '#211a28', '#33293d', '#4b3d58', '#6a5878'],
    eye: ['#0c0a12', '#14111c', '#1c1826', '#241f30', '#2c263a'],
    blush: ['#5a2030', '#a04850', '#d87070', '#f09a90', '#ffc4b8'],
    hoodie: ['#1e2028', '#3a3d48', '#5c606c', '#868a94', '#b4b8c0'],
    pants: ['#14161f', '#232838', '#363d52', '#4f586f', '#6f7a92'],
    shoe: ['#141218', '#25222b', '#3a3640', '#524d58', '#6e6874'],
    yellow: ['#4a3010', '#8f6414', '#d8a21e', '#f4cc3c', '#fff0a0'],
    metal: ['#1a1c24', '#363a46', '#5e6472', '#8f96a4', '#c8ced8'],
    tire: ['#0e0e14', '#1a1a22', '#28282f', '#3a3a44', '#50505c'],
    seat: ['#16141c', '#24212c', '#34303e', '#47424f', '#5e5866'],
    concrete: ['#24252c', '#41434c', '#62656e', '#878a92', '#b0b2b8'],
  },
  materials: {
    skin: { ramp: 'skin' },
    hair: { ramp: 'hair' },
    eye: { ramp: 'eye' },
    blush: { ramp: 'blush' },
    hoodie: { ramp: 'hoodie' },
    pants: { ramp: 'pants' },
    shoe: { ramp: 'shoe' },
    notebook: { ramp: 'yellow' },
    metal: { ramp: 'metal' },
    tire: { ramp: 'tire' },
    seat: { ramp: 'seat' },
    concrete: { ramp: 'concrete' },
  },
  capMaterial: 'concrete',
  glowRamp: 'yellow',
};
