// Phaser 게임 생성. 캔버스는 1920×1080 고정, 화면 크기에 맞춰 늘린다(FIT).
import Phaser from 'phaser';
import { PrologueScene, VIEW_H, VIEW_W } from './PrologueScene';
import type { gameStore as GameStoreT } from '../state/store';

export function createGame(parent: HTMLElement, store: typeof GameStoreT): Promise<{ game: Phaser.Game; scene: PrologueScene }> {
  return new Promise((resolve) => {
    const scene = new PrologueScene(store);
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: VIEW_W,
      height: VIEW_H,
      backgroundColor: '#000000',
      pixelArt: true,
      antialias: false,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      audio: { noAudio: true },
      banner: false,
      scene: [],
    });
    scene.onReady = () => resolve({ game, scene });
    game.scene.add('prologue', scene, true);
  });
}
