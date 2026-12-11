// 시나리오 실행기: 장면 데이터의 명령을 차례로 실행한다. 무대와 UI는 인터페이스로만 다룬다.
import type { StoreApi } from 'zustand/vanilla';
import type { GameActions, GameState } from '../state/store';
import { cleanName, fillName } from './text';
import type { Op, Point, Scene, Stage, Ui } from './types';

type Store = StoreApi<GameState & GameActions>;

export class ScenarioRunner {
  private stopped = false;
  constructor(private scene: Scene, private stage: Stage, private ui: Ui, private store: Store) {}

  stop() { this.stopped = true; }

  async run(from = 0): Promise<void> {
    const s = this.store.getState();
    s.setControl(false);
    s.setCutscene({ running: true });
    for (let i = from; i < this.scene.ops.length && !this.stopped; i++) {
      this.store.getState().setCutscene({ step: i });
      await this.exec(this.scene.ops[i]);
    }
    this.store.getState().setCutscene({ running: false });
  }

  private pt(p: Point | string): Point {
    return typeof p === 'string' ? this.stage.resolvePoint(p) : p;
  }

  private async exec(o: Op): Promise<void> {
    const st = this.store.getState();
    switch (o.op) {
      case 'say': {
        if (o.pose) this.stage.pose(o.who, o.pose);
        this.stage.talking(o.who);
        await this.ui.say(o.who, fillName(o.text, this.store.getState().playerName));
        this.stage.talking(null);
        return;
      }
      case 'nameInput': {
        st.setUi({ nameInput: true });
        const raw = await this.ui.nameInput(o.title);
        const name = cleanName(raw);
        if (!name) throw new Error('이름 입력이 비어 있다');
        this.store.getState().setPlayerName(name);
        this.store.getState().setUi({ nameInput: false });
        return;
      }
      case 'wait': return this.stage.wait(o.ms);
      case 'cut': st.setCutscene({ cut: o.id }); return;
      case 'pose': this.stage.pose(o.who, o.pose, o.at ? this.pt(o.at) : undefined, o.facing); return;
      case 'move': return this.stage.move(o.who, o.path.map((p) => this.pt(p)), o.speed);
      case 'show': this.stage.show(o.who, o.pose, this.pt(o.at)); return;
      case 'hide': this.stage.hide(o.who); return;
      case 'object': return this.stage.object(o.id, o.state, o.ms);
      case 'light': return this.stage.light(o.state, o.ms);
      case 'fade': return this.stage.fade(o.to, o.ms);
      case 'dateCard': return this.ui.dateCard(o.text, o.ms);
      case 'camera': return this.stage.camera(o.zoom, o.center ? this.pt(o.center) : undefined, o.ms);
      case 'ui':
        if (o.objective !== undefined) st.setObjective(o.objective);
        if (o.moveHint !== undefined) st.setUi({ moveHint: o.moveHint });
        return;
      case 'control': st.setControl(o.enabled); return;
      case 'sound': return; // 소리 에셋이 생기면 여기서 재생한다
      case 'parallel': await Promise.all(o.ops.map((x) => this.exec(x))); return;
      case 'complete': st.completeScene(); return;
    }
  }
}
