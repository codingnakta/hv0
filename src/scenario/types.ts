// 시나리오 데이터 형식. 장면마다 JSON 하나 (src/data/scenes/*.json), 실행은 runner.ts.
// 새 장면은 같은 명령으로 데이터만 추가한다. 선택지·분기는 필요해질 때 명령을 더한다.

export type ActorId = 'child' | 'hana';
export type Point = [number, number];

export type Op =
  /** 대사. text의 {PLAYER_NAME}은 입력한 이름으로 바뀐다. pose를 주면 말하는 동안 그 자세. */
  | { op: 'say'; who: 'hana' | 'child'; text: string; pose?: string }
  /** 이름 입력 UI를 띄우고 확인될 때까지 기다린다. */
  | { op: 'nameInput'; title: string }
  | { op: 'wait'; ms: number }
  /** 컷 표시 (진행 상태 기록용). */
  | { op: 'cut'; id: string }
  /** 자세(프레임 이름 또는 애니메이션)를 바꾼다. at을 주면 그 자리로 옮긴다. */
  | { op: 'pose'; who: ActorId; pose: string; at?: Point | string; facing?: 'left' | 'right' }
  /** 걸어서 이동한다 (순간이동 없음). path는 지나는 점들. */
  | { op: 'move'; who: ActorId; path: (Point | string)[]; speed?: number }
  | { op: 'show'; who: ActorId; pose: string; at: Point | string }
  | { op: 'hide'; who: ActorId }
  /** 사물 상태: door(0 닫힘,1 조금,2 열림), curtain(0~1 비율로 애니메이션), blanket(상태 이름). */
  | { op: 'object'; id: 'door' | 'curtain' | 'blanket'; state: number | string; ms?: number }
  /** 조명: gap(커튼 틈 빛) / open(활짝). */
  | { op: 'light'; state: 'gap' | 'open'; ms?: number }
  | { op: 'fade'; to: 'in' | 'out'; ms: number }
  | { op: 'dateCard'; text: string; ms: number }
  /** 카메라: zoom(1 = 방 전체), center(원본 좌표). */
  | { op: 'camera'; zoom: number; center?: Point | string; ms?: number }
  | { op: 'ui'; objective?: string | null; moveHint?: boolean }
  | { op: 'control'; enabled: boolean }
  /** 소리 연출 자리 (현재는 소리 없이 진행, 데이터만 유지). */
  | { op: 'sound'; id: string }
  /** 여러 명령을 동시에 실행하고 모두 끝나길 기다린다. */
  | { op: 'parallel'; ops: Op[] }
  | { op: 'complete' };

export type Scene = { id: string; title: string; room: string; date?: string; next?: string; ops: Op[] };

/** 무대(Phaser)가 구현할 기능. 시나리오 실행기는 이것만 안다. */
export interface Stage {
  pose(who: ActorId, pose: string, at?: Point, facing?: 'left' | 'right'): void;
  move(who: ActorId, path: Point[], speed?: number): Promise<void>;
  show(who: ActorId, pose: string, at: Point): void;
  hide(who: ActorId): void;
  object(id: 'door' | 'curtain' | 'blanket', state: number | string, ms?: number): Promise<void>;
  light(state: 'gap' | 'open', ms?: number): Promise<void>;
  fade(to: 'in' | 'out', ms: number): Promise<void>;
  camera(zoom: number, center?: Point, ms?: number): Promise<void>;
  talking(who: ActorId | null): void;
  wait(ms: number): Promise<void>;
  resolvePoint(name: string): Point;
}

/** 화면 UI(React)가 구현할 기능. */
export interface Ui {
  say(who: 'hana' | 'child', text: string): Promise<void>;
  nameInput(title: string): Promise<string>;
  dateCard(text: string, ms: number): Promise<void>;
}
