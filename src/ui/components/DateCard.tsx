import { useGame } from '../../state/store';

/** 검은 화면 위 날짜 자막. 나타났다가 사라지는 시간은 dateCard.ms에 맞춘다. */
export function DateCard() {
  const card = useGame((s) => s.ui.dateCard);
  if (!card) return null;
  return (
    <div className="date-card" style={{ animationDuration: `${card.ms}ms` }}>
      {card.text}
    </div>
  );
}
