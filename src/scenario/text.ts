// 대사 문자열 처리: 이름 치환, 화자 이름, 이름 검사.

export const NAME_TOKEN = '{PLAYER_NAME}';
export const NAME_MAX = 12;

export function fillName(text: string, name: string): string {
  return text.split(NAME_TOKEN).join(name);
}

/** 화자 표시: 하나는 아이의 관점에서 '엄마', 아이는 이름 입력 전 '나', 입력 후 그 이름. */
export function speakerLabel(who: 'hana' | 'child', playerName: string): string {
  if (who === 'hana') return '엄마';
  return playerName.trim() ? playerName.trim() : '나';
}

/** 이름 정리: 앞뒤 공백 제거, 연속 공백은 하나로. 공백만 있으면 null. */
export function cleanName(raw: string): string | null {
  const t = raw.replace(/\s+/g, ' ').trim();
  if (!t) return null;
  return [...t].slice(0, NAME_MAX).join('');
}
