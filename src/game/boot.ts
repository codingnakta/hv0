// 게임 시작: Phaser 무대를 만들고 SCN_PRO_01 시나리오를 실행한다. React와 별개로 한 번만 돈다.
import sceneData from '../data/scenes/SCN_PRO_01.json';
import { ScenarioRunner } from '../scenario/runner';
import type { Scene } from '../scenario/types';
import { gameStore } from '../state/store';
import { UiBridge } from '../ui/bridge';
import { createGame } from './createGame';

export const bridge = new UiBridge(gameStore);
let started = false;

export async function boot(parent: HTMLElement) {
  if (started) return;
  started = true;
  const { game, scene } = await createGame(parent, gameStore);
  // 자동 화면 확인용 (개발 모드에서만)
  if (import.meta.env.DEV) Object.assign(window, { __hv: { game, scene, store: gameStore, bridge } });
  const runner = new ScenarioRunner(sceneData as Scene, scene, bridge, gameStore);
  await runner.run();
}
