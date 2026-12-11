// 좌측 상단 목표와 이동 조작 안내. 안내는 플레이어가 조금 걸어 본 뒤 사라진다.
import { useEffect, useRef } from 'react';
import { gameStore, useGame } from '../../state/store';

export function Objective() {
  const objective = useGame((s) => s.objective);
  const hint = useGame((s) => s.ui.moveHint);
  const control = useGame((s) => s.controlEnabled);
  const pos = useGame((s) => s.playerPos);
  const start = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!control || !hint) { start.current = null; return; }
    start.current ??= pos;
    const moved = Math.hypot(pos.x - start.current.x, pos.y - start.current.y);
    if (moved > 24) {
      const t = window.setTimeout(() => gameStore.getState().setUi({ moveHint: false }), 1500);
      return () => window.clearTimeout(t);
    }
  }, [control, hint, pos]);

  if (!objective) return null;
  return (
    <div className="hud">
      <div className="objective">{objective}</div>
      <div className={`move-hint ${hint ? '' : 'hidden'}`}>
        <span className="keys"><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd></span>
        <span className="or">또는</span>
        <span className="keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span>
        <span>이동</span>
      </div>
    </div>
  );
}
