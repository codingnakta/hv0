// HUMAN VALUE 상태와 플래그 (수치는 초기값, 밸런스 때 조정)
export const initialState = {
  day: 0,
  cvs: 40,            // 시민가치점수 0~1000
  cr: 120,            // 상속액
  delegation: 0,      // 위임도 0~100 (화면에는 '편의도')
  humanity: 50,       // 인간성 0~100, 숨김
  trust: { jay: 40, robin: 20, ben: 30, luka: 30, rio: 20, ian: 10,
           teo: 20, echo: 0, yujin: 0, kai: 0, liv: 0 },
  noa_restore: 5,     // NOA 복구율 0~100
  noa_state: 'UNREGISTERED', // UNREGISTERED | HERITAGE | WIPED
  eden_life: 0,       // 0~3
  rec_followed: 0,
  rec_offered: 0,
  freeze_days: 0,     // 등급 심사 동결 남은 날
  truth: Array(11).fill(false), // truth[1]~truth[10]
  truth_last: false,
  flags: {
    data_sold: false, luka_debt: 0, ben_replaced: false, rio_treated: false,
    jay_married: false, black_market: false, ian_day_lent: false,
    echo_owned: false, echo_fragment: false, echo_clean: false,
    treatment_signed: false, can_walk: false,
    teo_ai_done: false, teo_letter: false,
    yujin_hidden: false, yujin_erased: false,
    ian_state: 'UNAWARE',   // UNAWARE | ALLY | BROKEN | LEARNED_FROM_EDEN
    admin_key: false,
    key_holder: 'NONE',     // NONE | PLAYER | KAI
    liv_choice: 'NONE',     // NONE | HUMAN | HANDOVER | TRUTH
    proxy_accepted: false, proxy_rejected: false, proxy_talked: false,
    echo_given: false,
  },
};

export const ALLY = 60;            // 신뢰 '동료' 기준
export const HUMANITY_HIGH = 70;
export const HUMANITY_MID = 50;

export const grade = (cvs) =>
  cvs >= 950 ? 'S' : cvs >= 800 ? 'A' : cvs >= 600 ? 'B' :
  cvs >= 400 ? 'C' : cvs >= 250 ? 'D' : cvs >= 100 ? 'E' : 'F';

const clamp = (v) => Math.max(0, Math.min(100, v));

// 선택 효과: 변수 증감(add), 값 지정(set), 플래그(flags), EDEN 추천 여부(rec)
// 확률 적발과 조건부 효과(11번)는 apply 쪽에서 처리한다.
export const CHOICES = {
  c1_sell:      { add: { cr: 150, delegation: 10, cvs: 10 }, flags: { data_sold: true }, rec: true },
  c1_keep:      { rec: false },
  cA_heritage:  { add: { cr: -200 }, set: { noa_state: 'HERITAGE' }, rec: false },
  cA_register:  { add: { cr: 50 }, set: { noa_state: 'WIPED', noa_restore: 0 }, rec: true },
  cA_luka:      { add: { 'trust.luka': 10 }, set: { noa_state: 'HERITAGE' }, flags: { luka_debt: 200 } },
  c2_replace:   { add: { cr: 400, cvs: 60, 'trust.ben': -40, humanity: -10 }, flags: { ben_replaced: true }, rec: true },
  c2_stay:      { add: { 'trust.ben': 20, humanity: 10 }, rec: false },
  c3_pay:       { add: { cr: -500, 'trust.rio': 30, humanity: 15 }, flags: { rio_treated: true }, rec: false },
  c3_skip:      { rec: true },
  c4_guarantee: { add: { cvs: -50, 'trust.jay': 25, 'trust.robin': 30, humanity: 10 }, flags: { jay_married: true }, rec: false },
  c4_refuse:    { add: { 'trust.jay': -10 }, rec: true },
  c5_legal:     { rec: true },
  c5_black:     { add: { 'trust.teo': 15, 'trust.kai': 10 }, flags: { black_market: true }, rec: false },
  c6_lend:      { add: { cr: 600, 'trust.ian': 30 }, flags: { ian_day_lent: true }, rec: true },
  c6_refuse:    { add: { 'trust.ian': -5 }, rec: false },
  c7_level1:    { add: { delegation: 10 }, set: { eden_life: 1 }, rec: true },
  c7_level2:    { add: { delegation: 15 }, set: { eden_life: 2 }, rec: true },
  c7_level3:    { add: { delegation: 20, 'trust.jay': -10 }, set: { eden_life: 3 }, rec: true },
  c7_stop:      { rec: false },
  cB_buy_echo:  { add: { cr: -300 }, flags: { echo_owned: true } },
  c8_sign:      { add: { delegation: 20 }, set: { eden_life: 3, noa_state: 'WIPED', noa_restore: 0 },
                  flags: { treatment_signed: true, can_walk: true }, rec: true },
  c8_refuse:    { add: { noa_restore: 10, humanity: 5 }, rec: false },
  c9_restore:   { add: { cr: -200, 'trust.luka': 10, noa_restore: 15 }, flags: { echo_fragment: true }, rec: false },
  c9_clean:     { flags: { echo_clean: true }, rec: true },
  c10_complete: { add: { 'trust.teo': 10, humanity: -5 }, flags: { teo_ai_done: true }, rec: true },
  c10_letter:   { add: { 'trust.teo': 20, humanity: 10 }, flags: { teo_letter: true }, rec: false },
  cC_hide:      { add: { cr: -200, cvs: -60, 'trust.yujin': 50, 'trust.kai': 15, humanity: 10 }, flags: { yujin_hidden: true }, rec: false },
  cC_expose:    { add: { cvs: 20 }, flags: { yujin_erased: true }, rec: true },
  c11_tell:     { add: { humanity: 5 }, rec: false },  // 아래에서 trust.ian으로 ALLY/BROKEN 판정
  c11_silent:   { add: { 'trust.ian': -15 }, flags: { ian_state: 'LEARNED_FROM_EDEN' }, rec: true },
  c12_give:     { add: { 'trust.kai': 40 }, flags: { key_holder: 'KAI' } },   // EDEN 추천 없음
  c12_keep:     { add: { 'trust.kai': -10 }, flags: { key_holder: 'PLAYER' } },
  c13_human:    { add: { 'trust.liv': 30, 'trust.kai': 15, humanity: 10 }, flags: { liv_choice: 'HUMAN' }, rec: false },
  c13_handover: { add: { cr: 300, cvs: 40, 'trust.kai': -30, humanity: -15 }, flags: { liv_choice: 'HANDOVER' }, rec: true },
  c13_truth:    { add: { 'trust.liv': 10, humanity: 5 }, flags: { liv_choice: 'TRUTH' }, rec: false },
  c14_talk:     { flags: { proxy_talked: true } },
  c14_accept:   { add: { delegation: 20 }, flags: { proxy_accepted: true }, rec: true },
  c14_reject:   { add: { humanity: 5 }, flags: { proxy_rejected: true }, rec: false },
  cD_give:      { add: { noa_restore: 20 }, flags: { echo_given: true } },
  cD_tell:      {},
};

export function applyChoice(s, id) {
  const c = CHOICES[id];
  for (const [k, v] of Object.entries(c.add ?? {})) {
    if (k.startsWith('trust.')) { const who = k.slice(6); s.trust[who] = clamp(s.trust[who] + v); }
    else if (k === 'cr' || k === 'cvs') s[k] = Math.max(0, s[k] + v);
    else s[k] = clamp(s[k] + v);
  }
  Object.assign(s, c.set ?? {});
  Object.assign(s.flags, c.flags ?? {});
  if (id === 'c11_tell') {
    const ally = s.trust.ian >= ALLY;
    s.trust.ian = clamp(s.trust.ian + (ally ? 20 : -20));
    s.flags.ian_state = ally ? 'ALLY' : 'BROKEN';
  }
  if (c.rec !== undefined) { s.rec_offered += 1; if (c.rec) s.rec_followed += 1; }
  return s;
}

// 매일 밤 정산
export function endOfDay(s) {
  if (s.noa_state !== 'WIPED') s.noa_restore = clamp(s.noa_restore + 1);
  s.delegation = clamp(s.delegation + s.eden_life);
  if (s.freeze_days > 0) s.freeze_days -= 1;
  s.day += 1;
  return s;
}

const alive = (s) => s.noa_state !== 'WIPED';

// 진실 단계 갱신 (이벤트가 열리는 날에 부르기)
export function updateTruth(s) {
  const t = s.truth;
  t[1] = true;
  if (s.day >= 5 && s.cvs >= 100) t[2] = true;
  if (s.day >= 11 && s.cvs >= 250) t[3] = true;
  if (s.flags.echo_fragment) t[4] = true;
  if (s.day >= 15 && !t[5] && s.trust.luka >= 50 && alive(s)) { t[5] = true; s.noa_restore = clamp(s.noa_restore + 25); }
  if (s.day >= 19 && s.cvs >= 600) t[6] = true;
  // t[7]: 유진 장면에서 t[6]이면 true / t[9]: 빈칸에서 리브를 만나면 true
  if (s.day >= 19 && t[4] && t[5] && alive(s) && s.noa_restore >= 60) { t[8] = true; s.flags.admin_key = true; }
  if (s.day >= 29) { t[10] = true; s.truth_last = t[4] && t[5] && t[8]; }
  return s;
}

export const recRate = (s) => s.rec_offered ? Math.round(s.rec_followed / s.rec_offered * 100) : 0;

// DAY 30에 고를 수 있는 엔딩
export function endingUnlocks(s) {
  const f = s.flags, T = s.trust;
  const allies = [T.ian >= ALLY, T.jay >= ALLY, f.yujin_hidden && T.yujin >= ALLY].filter(Boolean).length;
  const open = [1];
  if (s.delegation >= 70 && f.proxy_accepted) open.push(2);
  if ([1, 2, 3, 4, 5, 6, 7, 8].every((i) => s.truth[i]) && s.noa_restore >= 70 && allies >= 2) open.push(3);
  if (grade(s.cvs) === 'S' && f.key_holder === 'PLAYER' && s.humanity >= HUMANITY_MID) open.push(4);
  if (T.kai >= ALLY && s.humanity >= HUMANITY_HIGH) open.push(5);
  if (f.liv_choice === 'HUMAN' && s.truth_last && f.proxy_talked) open.push(6);
  return open;
}

export const hiddenEpilogue = (s) => alive(s) && s.flags.proxy_rejected && s.flags.rio_treated;
