import { useEffect, useRef } from 'react';
import { boot } from '../game/boot';
import { DateCard } from './components/DateCard';
import { DialogueBox } from './components/DialogueBox';
import { Fade } from './components/Fade';
import { NameInput } from './components/NameInput';
import { Objective } from './components/Objective';

/** 16:9 화면. 창 비율이 다르면 위아래나 양옆을 검게 남긴다. */
export function App() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => { if (host.current) void boot(host.current); }, []);
  return (
    <div className="frame">
      <div className="screen">
        <div className="game" ref={host} />
        <Objective />
        <DialogueBox />
        <DateCard />
        <Fade />
        <NameInput />
      </div>
    </div>
  );
}
