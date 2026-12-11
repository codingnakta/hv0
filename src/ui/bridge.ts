// 시나리오 실행기와 React UI 사이의 다리. 실행기는 Promise를 기다리고, UI 컴포넌트가 그것을 풀어 준다.
import type { StoreApi } from 'zustand/vanilla';
import type { GameActions, GameState } from '../state/store';
import type { Ui } from '../scenario/types';

type Store = StoreApi<GameState & GameActions>;

export class UiBridge implements Ui {
  private nextLine: (() => void) | null = null;
  private nameDone: ((name: string) => void) | null = null;
  private seq = 0;
  constructor(private store: Store) {}

  say(who: 'hana' | 'child', text: string): Promise<void> {
    return new Promise((resolve) => {
      this.nextLine = resolve;
      this.store.getState().showDialogue({ speaker: who, text, id: ++this.seq });
    });
  }

  /** 대화창이 다음 대사로 넘어갈 때 부른다. */
  advance() {
    const r = this.nextLine;
    this.nextLine = null;
    this.store.getState().showDialogue(null);
    r?.();
  }

  nameInput(_title: string): Promise<string> {
    void _title;
    return new Promise((resolve) => { this.nameDone = resolve; });
  }

  submitName(name: string) {
    const r = this.nameDone;
    this.nameDone = null;
    r?.(name);
  }

  dateCard(text: string, ms: number): Promise<void> {
    this.store.getState().setUi({ dateCard: { text, ms } });
    return new Promise((resolve) => setTimeout(() => { this.store.getState().setUi({ dateCard: null }); resolve(); }, ms));
  }
}
