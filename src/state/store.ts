// 게임 상태 (Zustand). 프롤로그 장면 상태와 이야기 분기 상태(branch-flags)를 나눠 둔다.
// 프롤로그에서 어린 주인공이 걷는 것은 controlEnabled(장면 조작)로만 표현하고,
// 성인 주인공의 치료 결과인 branch.flags.can_walk는 건드리지 않는다.
import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { initialState } from '../branch-flags.js';

export type Speaker = 'hana' | 'child' | 'ui';
export type Dialogue = { speaker: Speaker; text: string; id: number };

export type GameState = {
  /** 플레이어가 입력한 이름. 입력 전에는 빈 문자열. */
  playerName: string;
  sceneId: string;
  /** 현재 컷씬 진행 위치 (시나리오 단계 번호와 컷 이름). */
  cutscene: { step: number; cut: string; running: boolean };
  /** 어린 주인공 위치 (원본 픽셀 좌표, 발 밑). */
  playerPos: { x: number; y: number };
  controlEnabled: boolean;
  objective: string | null;
  sceneComplete: boolean;
  /** 화면에 떠 있는 UI. */
  ui: {
    dialogue: Dialogue | null;
    nameInput: boolean;
    dateCard: { text: string; ms: number } | null;
    moveHint: boolean;
    /** 검은 화면 덮개: 1이면 완전히 검다. ms 동안 바뀐다. */
    fade: { to: 0 | 1; ms: number };
  };
  /** 이야기 분기 상태 (src/branch-flags.js의 초기값을 복사). */
  branch: typeof initialState;
};

export type GameActions = {
  setPlayerName: (name: string) => void;
  setCutscene: (c: Partial<GameState['cutscene']>) => void;
  setPlayerPos: (x: number, y: number) => void;
  setControl: (on: boolean) => void;
  setObjective: (text: string | null) => void;
  completeScene: () => void;
  showDialogue: (d: Dialogue | null) => void;
  setUi: (u: Partial<GameState['ui']>) => void;
  reset: (sceneId?: string) => void;
};

const fresh = (sceneId = 'SCN_PRO_01'): GameState => ({
  playerName: '',
  sceneId,
  cutscene: { step: 0, cut: '', running: false },
  playerPos: { x: 0, y: 0 },
  controlEnabled: false,
  objective: null,
  sceneComplete: false,
  ui: { dialogue: null, nameInput: false, dateCard: null, moveHint: false, fade: { to: 1, ms: 0 } },
  branch: structuredClone(initialState),
});

export function createGameStore(sceneId?: string) {
  return createStore<GameState & GameActions>()((set) => ({
    ...fresh(sceneId),
    setPlayerName: (name) => set({ playerName: name }),
    setCutscene: (c) => set((s) => ({ cutscene: { ...s.cutscene, ...c } })),
    setPlayerPos: (x, y) => set({ playerPos: { x, y } }),
    setControl: (on) => set({ controlEnabled: on }),
    setObjective: (text) => set({ objective: text }),
    completeScene: () => set({ sceneComplete: true }),
    showDialogue: (d) => set((s) => ({ ui: { ...s.ui, dialogue: d } })),
    setUi: (u) => set((s) => ({ ui: { ...s.ui, ...u } })),
    reset: (id) => set(fresh(id)),
  }));
}

export const gameStore = createGameStore();
export const useGame = <T,>(sel: (s: GameState & GameActions) => T): T => useStore(gameStore, sel);
