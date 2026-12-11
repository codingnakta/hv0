// SCN_PRO_01 무대: 방 레이어를 깔고, 시나리오 실행기의 Stage 명령(자세·이동·사물·조명·카메라)을 수행한다.
// 컷씬이 끝나면 플레이어가 방향키/WASD로 아이를 움직인다.
import Phaser from 'phaser';
import room from '../data/rooms/apartment_room.json';
import type { ActorId, Point, Stage } from '../scenario/types';
import type { gameStore as GameStoreT } from '../state/store';

type Layer = { file: string; x: number; y: number; frameW: number; frameH: number; frames: number; names?: string[]; dust?: Point[]; openFrames?: number; swayClosed?: number[]; swayOpen?: number[] };
type Manifest = { size: [number, number]; scale: number; layers: Record<string, Layer> };

export const VIEW_W = 1920, VIEW_H = 1080, BASE_ZOOM = 8;
const ASSETS = './assets/pro01/';

// 그리는 순서 (작을수록 뒤)
const D = {
  outside: 0, trees: 1, back: 2, door: 3, curtains: 4, props: 5,
  patch: 6.5, inBed: 7, blanket: 8, actor: 10, ambient: 30, shaft: 31, dust: 32, // 빛 조각은 아이 얼굴 아래에 깔린다
} as const;

type Actor = {
  id: ActorId;
  sprite: Phaser.GameObjects.Sprite;
  names: string[];
  pose: string;
  talking: boolean;
  walking: boolean;
};

export class PrologueScene extends Phaser.Scene implements Stage {
  private manifest!: Manifest;
  private actors = {} as Record<ActorId, Actor>;
  private images: Record<string, Phaser.GameObjects.Sprite> = {};
  private ambient!: Phaser.GameObjects.Rectangle;
  private dust: Phaser.GameObjects.Rectangle[] = [];
  private lightState: 'gap' | 'open' = 'gap';
  private curtainOpen = false;
  private keys!: Record<'W' | 'A' | 'S' | 'D' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT', Phaser.Input.Keyboard.Key>;
  private facing: 'left' | 'right' | 'front' | 'back' = 'right';
  private stepT = 0;
  onReady: (() => void) | null = null;

  constructor(private store: typeof GameStoreT) {
    super('prologue');
  }

  preload() {
    this.load.json('manifest', `${ASSETS}manifest.json`);
    this.load.on('filecomplete-json-manifest', (_k: string, _t: string, data: Manifest) => {
      this.manifest = data;
      for (const [key, l] of Object.entries(data.layers)) {
        this.load.spritesheet(key, ASSETS + l.file, { frameWidth: l.frameW, frameHeight: l.frameH });
      }
    });
  }

  create() {
    const m = this.manifest;
    const add = (key: string, depth: number, frame = 0) => {
      const l = m.layers[key];
      const s = this.add.sprite(l.x, l.y, key, frame).setOrigin(0, 0).setDepth(depth);
      this.images[key] = s;
      return s;
    };
    add('outside', D.outside);
    add('trees', D.trees);
    add('room_back', D.back);
    add('door', D.door);
    add('curtains', D.curtains);
    add('room_props', D.props);
    add('light_gap', D.patch).setBlendMode(Phaser.BlendModes.SCREEN);
    add('light_open', D.patch).setBlendMode(Phaser.BlendModes.SCREEN).setAlpha(0);
    add('blanket', D.blanket);
    add('shaft_gap', D.shaft).setBlendMode(Phaser.BlendModes.SCREEN);
    add('shaft_open', D.shaft).setBlendMode(Phaser.BlendModes.SCREEN).setAlpha(0);
    // 커튼이 닫힌 방의 어둑함: 따뜻한 색을 곱한다
    this.ambient = this.add.rectangle(0, 0, m.size[0], m.size[1], 0xcbbcb2).setOrigin(0, 0).setDepth(D.ambient).setBlendMode(Phaser.BlendModes.MULTIPLY);

    for (const id of ['child', 'hana'] as const) {
      const names = m.layers[id].names ?? [];
      const sprite = this.add.sprite(0, 0, id, 0).setOrigin(0.5, 1).setVisible(false);
      this.actors[id] = { id, sprite, names, pose: names[0], talking: false, walking: false };
    }
    this.makeDust();

    // 창밖 나무와 커튼이 아주 느리게 흔들린다
    let tf = 0;
    this.time.addEvent({ delay: 900, loop: true, callback: () => {
      tf = (tf + 1) % 4;
      this.images.trees.setFrame(tf);
      const c = m.layers.curtains;
      if (!this.tweens.isTweening(this.images.curtains)) {
        const sway = this.curtainOpen ? c.swayOpen! : c.swayClosed!;
        this.images.curtains.setFrame(sway[tf % sway.length]);
      }
    } });
    // 말하는 입, 눈 깜빡임
    this.time.addEvent({ delay: 130, loop: true, callback: () => this.animateFaces() });

    const cam = this.cameras.main;
    cam.setBounds(0, 0, m.size[0], m.size[1]);
    cam.setZoom(BASE_ZOOM);
    cam.centerOn(m.size[0] / 2, m.size[1] / 2);
    cam.setBackgroundColor('#000000');

    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT', false) as PrologueScene['keys'];
    this.onReady?.();
  }

  // ───────────────────────── Stage 구현 ─────────────────────────

  resolvePoint(name: string): Point {
    const p = (room.stage as Record<string, number[]>)[name];
    if (!p) throw new Error(`무대 좌표가 없다: ${name}`);
    return [p[0], p[1]];
  }

  private frameOf(a: Actor, pose: string) {
    const i = a.names.indexOf(pose);
    if (i < 0) throw new Error(`${a.id}에 '${pose}' 프레임이 없다`);
    return i;
  }

  private has(a: Actor, pose: string) { return a.names.includes(pose); }

  /** 침대 안에 있는 자세면 이불 뒤로, 아니면 발 위치로 앞뒤를 정한다. */
  private depthFor(a: Actor) {
    if (a.id === 'child' && /^(lie|sit)/.test(a.pose)) return D.inBed;
    return D.actor + a.sprite.y / 1000;
  }

  pose(who: ActorId, pose: string, at?: Point, facing?: 'left' | 'right') {
    const a = this.actors[who];
    let p = pose;
    if (facing && this.has(a, `${facing}_0`) && /^(left|right)_/.test(pose)) p = `${facing}_0`;
    a.pose = p;
    a.sprite.setFrame(this.frameOf(a, p));
    if (at) a.sprite.setPosition(at[0], at[1]);
    a.sprite.setVisible(true).setDepth(this.depthFor(a));
    if (who === 'child') this.store.getState().setPlayerPos(a.sprite.x, a.sprite.y);
  }

  show(who: ActorId, pose: string, at: Point) { this.pose(who, pose, at); }
  hide(who: ActorId) { this.actors[who].sprite.setVisible(false); }

  talking(who: ActorId | null) {
    for (const a of Object.values(this.actors)) {
      a.talking = a.id === who;
      if (!a.talking && !a.walking) a.sprite.setFrame(this.frameOf(a, a.pose));
    }
  }

  private talkFrame(a: Actor) {
    const base = a.pose.replace(/_0$/, '');
    const t = `${base}_talk`;
    return this.has(a, t) ? t : null;
  }

  private blinkT: Record<ActorId, number> = { child: 30, hana: 18 };
  private animateFaces() {
    for (const a of Object.values(this.actors)) {
      if (!a.sprite.visible || a.walking) continue;
      const talk = this.talkFrame(a);
      if (a.talking && talk) {
        // 입을 여닫는다 (가끔 쉬어서 기계적이지 않게)
        const open = Math.random() < 0.62;
        a.sprite.setFrame(this.frameOf(a, open ? talk : a.pose));
        continue;
      }
      // 눈 깜빡임
      const blink = `${a.pose.replace(/_0$/, '')}_blink`;
      if (!this.has(a, blink)) continue;
      this.blinkT[a.id]--;
      if (this.blinkT[a.id] === 0) a.sprite.setFrame(this.frameOf(a, blink));
      if (this.blinkT[a.id] < 0) {
        a.sprite.setFrame(this.frameOf(a, a.pose));
        this.blinkT[a.id] = 20 + Math.floor(Math.random() * 25);
      }
    }
  }

  private dirOf(a: Actor, dx: number, dy: number): 'left' | 'right' | 'front' | 'back' {
    if (Math.abs(dx) >= Math.abs(dy) * 0.7 || (a.id === 'hana' && dy < 0)) return dx < 0 ? 'left' : 'right';
    return dy > 0 ? 'front' : 'back';
  }

  private walkFrames(a: Actor, dir: string) {
    const seq = [0, 1, 0, 2].map((i) => `${dir}_${i}`).filter((n) => this.has(a, n));
    return seq.length ? seq : [a.pose];
  }

  move(who: ActorId, path: Point[], speed = 30): Promise<void> {
    const a = this.actors[who];
    a.walking = true;
    a.sprite.setVisible(true);
    let chain = Promise.resolve();
    let lastDir = 'right';
    for (const [tx, ty] of path) {
      chain = chain.then(() => new Promise<void>((resolve) => {
        const dx = tx - a.sprite.x, dy = ty - a.sprite.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.5) return resolve();
        const dir = this.dirOf(a, dx, dy);
        lastDir = dir;
        const frames = this.walkFrames(a, dir);
        let k = 0;
        const step = this.time.addEvent({ delay: 125, loop: true, callback: () => { a.sprite.setFrame(this.frameOf(a, frames[k++ % frames.length])); } });
        a.sprite.setFrame(this.frameOf(a, frames[0]));
        this.tweens.add({
          targets: a.sprite, x: tx, y: ty, duration: (dist / speed) * 1000, ease: 'Linear',
          onUpdate: () => {
            a.sprite.setDepth(D.actor + a.sprite.y / 1000);
            if (who === 'child') this.store.getState().setPlayerPos(a.sprite.x, a.sprite.y);
          },
          onComplete: () => { step.remove(); resolve(); },
        });
      }));
    }
    return chain.then(() => {
      a.walking = false;
      const stand = `${lastDir}_0`;
      a.pose = this.has(a, stand) ? stand : a.names[0];
      a.sprite.setFrame(this.frameOf(a, a.pose)).setDepth(this.depthFor(a));
    });
  }

  object(id: 'door' | 'curtain' | 'blanket', state: number | string, ms = 0): Promise<void> {
    if (id === 'door') { this.images.door.setFrame(Number(state)); return this.wait(ms); }
    if (id === 'blanket') {
      const names = this.manifest.layers.blanket.names ?? [];
      this.images.blanket.setFrame(Math.max(0, names.indexOf(String(state))));
      return this.wait(ms);
    }
    // 커튼: 열림 단계 프레임을 차례로
    const n = this.manifest.layers.curtains.openFrames ?? 1;
    const target = Number(state) >= 1 ? n - 1 : 0;
    this.curtainOpen = target > 0;
    if (!ms) { this.images.curtains.setFrame(target); return Promise.resolve(); }
    const from = Number(this.images.curtains.frame.name) || 0;
    const counter = { v: from };
    return new Promise((resolve) => {
      this.tweens.add({
        targets: counter, v: target, duration: ms, ease: 'Sine.easeInOut',
        onUpdate: () => this.images.curtains.setFrame(Math.round(counter.v)),
        onComplete: () => resolve(),
      });
    });
  }

  light(state: 'gap' | 'open', ms = 0): Promise<void> {
    this.lightState = state;
    const open = state === 'open';
    const ambient = Phaser.Display.Color.ValueToColor(open ? 0xffffff : 0xcbbcb2);
    const cur = Phaser.Display.Color.ValueToColor(this.ambient.fillColor);
    const targets: [Phaser.GameObjects.Sprite, number][] = [
      [this.images.light_gap, open ? 0 : 1], [this.shaftGap, open ? 0 : 1],
      [this.images.light_open, open ? 1 : 0], [this.shaftOpen, open ? 1 : 0],
    ];
    if (!ms) {
      for (const [t, a] of targets) t.setAlpha(a);
      this.ambient.setFillStyle(ambient.color);
      this.placeDust();
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      for (const [t, a] of targets) this.tweens.add({ targets: t, alpha: a, duration: ms });
      const c = { t: 0 };
      this.tweens.add({
        targets: c, t: 1, duration: ms, ease: 'Sine.easeOut',
        onUpdate: () => {
          const col = Phaser.Display.Color.Interpolate.ColorWithColor(cur, ambient, 1, c.t);
          this.ambient.setFillStyle(Phaser.Display.Color.GetColor(col.r, col.g, col.b));
        },
        onComplete: () => { this.placeDust(); resolve(); },
      });
    });
  }

  private get shaftGap() { return this.images.shaft_gap; }
  private get shaftOpen() { return this.images.shaft_open; }

  fade(to: 'in' | 'out', ms: number): Promise<void> {
    this.store.getState().setUi({ fade: { to: to === 'out' ? 1 : 0, ms } });
    return this.wait(ms);
  }

  camera(zoom: number, center?: Point, ms = 0): Promise<void> {
    const cam = this.cameras.main;
    const c = center ?? [this.manifest.size[0] / 2, this.manifest.size[1] / 2];
    const z = BASE_ZOOM * zoom;
    if (!ms) { cam.setZoom(z); cam.centerOn(c[0], c[1]); return Promise.resolve(); }
    return new Promise((resolve) => {
      cam.zoomTo(z, ms, 'Sine.easeInOut', true);
      cam.pan(c[0], c[1], ms, 'Sine.easeInOut', true, (_c: Phaser.Cameras.Scene2D.Camera, p: number) => { if (p >= 1) resolve(); });
    });
  }

  wait(ms: number): Promise<void> {
    if (!ms) return Promise.resolve();
    return new Promise((resolve) => this.time.delayedCall(ms, () => resolve()));
  }

  // ───────────────────────── 먼지와 플레이어 조작 ─────────────────────────

  private makeDust() {
    for (let i = 0; i < 26; i++) {
      const r = this.add.rectangle(0, 0, 1, 1, 0xfff3d0).setOrigin(0, 0).setDepth(D.dust).setAlpha(0);
      this.dust.push(r);
    }
    this.placeDust();
    this.time.addEvent({ delay: 120, loop: true, callback: () => {
      const t = this.time.now / 1000;
      this.dust.forEach((d, i) => {
        const base = d.getData('base') as Point | undefined;
        if (!base) return;
        d.setPosition(Math.round(base[0] + Math.sin(t * 0.4 + i) * 2), Math.round(base[1] + ((t * (0.6 + (i % 5) * 0.15) + i * 3) % 6) - 3));
        d.setAlpha(0.35 + 0.35 * Math.sin(t * 0.9 + i * 1.7));
      });
    } });
  }

  private placeDust() {
    const pts = this.manifest.layers[this.lightState === 'open' ? 'shaft_open' : 'shaft_gap'].dust ?? [];
    this.dust.forEach((d, i) => { const p = pts[(i * 7) % Math.max(1, pts.length)]; d.setData('base', p ?? null); });
  }

  private blocked(x: number, y: number) {
    const w = room.walk;
    if (x < w.minX || x > w.maxX || y < w.minY || y > w.maxY) return true;
    return w.blocked.some((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
  }

  update(_t: number, dtMs: number) {
    const s = this.store.getState();
    if (!s.controlEnabled) return;
    const a = this.actors.child;
    const k = this.keys;
    const ix = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
    const iy = (k.DOWN.isDown || k.S.isDown ? 1 : 0) - (k.UP.isDown || k.W.isDown ? 1 : 0);
    if (!ix && !iy) {
      if (a.walking) { a.walking = false; a.pose = `${this.facing}_0`; a.sprite.setFrame(this.frameOf(a, a.pose)); }
      return;
    }
    const sp = 38 * (dtMs / 1000), len = Math.hypot(ix, iy);
    const nx = a.sprite.x + (ix / len) * sp, ny = a.sprite.y + (iy / len) * sp * 0.8;
    // 막히면 한 축씩 미끄러진다
    if (!this.blocked(nx, ny)) a.sprite.setPosition(nx, ny);
    else if (!this.blocked(nx, a.sprite.y)) a.sprite.x = nx;
    else if (!this.blocked(a.sprite.x, ny)) a.sprite.y = ny;
    this.facing = ix ? (ix < 0 ? 'left' : 'right') : iy > 0 ? 'front' : 'back';
    a.walking = true;
    this.stepT += dtMs;
    const seq = [0, 1, 0, 2];
    a.pose = `${this.facing}_0`;
    a.sprite.setFrame(this.frameOf(a, `${this.facing}_${seq[Math.floor(this.stepT / 125) % 4]}`));
    a.sprite.setDepth(D.actor + a.sprite.y / 1000);
    s.setPlayerPos(Math.round(a.sprite.x), Math.round(a.sprite.y));
  }
}
