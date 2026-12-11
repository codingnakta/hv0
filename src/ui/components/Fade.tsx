import { useGame } from '../../state/store';

export function Fade() {
  const fade = useGame((s) => s.ui.fade);
  return <div className="fade" style={{ opacity: fade.to, transitionDuration: `${fade.ms}ms` }} />;
}
