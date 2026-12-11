// 대화창: 글자가 한 자씩 나온다. 첫 입력은 문장을 바로 다 보여 주고, 다음 입력에 넘어간다.
import { useEffect, useRef, useState } from 'react';
import { bridge } from '../../game/boot';
import { speakerLabel } from '../../scenario/text';
import { gameStore, useGame } from '../../state/store';

const CHAR_MS = 38;
const ADVANCE_KEYS = new Set([' ', 'Enter', 'z', 'Z']);

export function DialogueBox() {
  const line = useGame((s) => s.ui.dialogue);
  const name = useGame((s) => s.playerName);
  const [shown, setShown] = useState(0);
  // 입력 처리는 화면 갱신을 기다리지 않도록 ref로 판단한다
  const typing = useRef({ id: -1, shown: 0, total: 0, timer: 0 });

  useEffect(() => {
    const t = typing.current;
    window.clearInterval(t.timer);
    t.id = line?.id ?? -1;
    t.shown = 0;
    t.total = line ? [...line.text].length : 0;
    setShown(0);
    if (!line) return;
    t.timer = window.setInterval(() => {
      t.shown = Math.min(t.total, t.shown + 1);
      setShown(t.shown);
      if (t.shown >= t.total) window.clearInterval(t.timer);
    }, CHAR_MS);
    return () => window.clearInterval(t.timer);
  }, [line]);

  useEffect(() => {
    const press = () => {
      const s = gameStore.getState();
      const t = typing.current;
      if (!s.ui.dialogue || s.ui.nameInput || s.ui.dialogue.id !== t.id) return;
      if (t.shown < t.total) {
        window.clearInterval(t.timer);
        t.shown = t.total;
        setShown(t.total);
      } else {
        bridge.advance();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (!ADVANCE_KEYS.has(e.key) || e.repeat || e.isComposing) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return;
      e.preventDefault();
      press();
    };
    const onPointer = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('.dialogue')) press();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onPointer); };
  }, []);

  if (!line || line.speaker === 'ui') return null;
  const chars = [...line.text];
  return (
    <div className="dialogue" role="dialog" aria-live="polite">
      <div className="dialogue-speaker">{speakerLabel(line.speaker, name)}</div>
      <p className="dialogue-text">
        {chars.slice(0, shown).join('')}
        <span className="dialogue-rest" aria-hidden>{chars.slice(shown).join('')}</span>
      </p>
      {shown >= chars.length && <div className="dialogue-next" aria-hidden />}
    </div>
  );
}
