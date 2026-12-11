// 이름 입력. 한글 조합 중의 Enter는 무시하고, 공백만 있는 이름은 받지 않는다.
import { useEffect, useRef, useState } from 'react';
import { bridge } from '../../game/boot';
import { cleanName, NAME_MAX } from '../../scenario/text';
import { useGame } from '../../state/store';

export const NAME_TITLE = '당신의 이름은 무엇인가요?';

export function NameInput() {
  const open = useGame((s) => s.ui.nameInput);
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const composing = useRef(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setValue('');
    setError(false);
    const t = window.setTimeout(() => input.current?.focus(), 50);
    return () => window.clearTimeout(t);
  }, [open]);

  if (!open) return null;
  const name = cleanName(value);

  const submit = () => {
    if (composing.current) return;
    if (!name) { setError(true); input.current?.focus(); return; }
    bridge.submitName(name);
  };

  return (
    <div className="name-layer">
      <form className="name-box" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <h1 className="name-title">{NAME_TITLE}</h1>
        <input
          ref={input}
          className="name-field"
          value={value}
          autoComplete="off"
          spellCheck={false}
          aria-label="이름"
          onCompositionStart={() => { composing.current = true; }}
          onCompositionEnd={(e) => { composing.current = false; setValue(e.currentTarget.value); }}
          onChange={(e) => { setValue(e.target.value); setError(false); }}
          onKeyDown={(e) => {
            // 조합 중 Enter(keyCode 229)는 글자 확정용이라 제출하지 않는다
            if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229 || composing.current)) e.preventDefault();
          }}
        />
        <div className="name-foot">
          <span className={error ? 'name-error' : 'name-help'}>
            {error ? '이름을 입력해 주세요.' : `최대 ${NAME_MAX}자`}
          </span>
          <button className="name-ok" type="submit" disabled={!name}>확인</button>
        </div>
      </form>
    </div>
  );
}
