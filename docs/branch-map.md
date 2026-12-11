# HUMAN VALUE 분기 지도

Dec 11, 2026 · @다연

플레이어의 선택이 어떤 숫자를 얼마나 바꾸고, 이야기가 실제로 어디서 갈리며, 엔딩 6개가 어떤 조건에서 열리는지 정리한 지도다. 스토리 바이블의 확정된 결정은 그대로 따른다.

## 읽는 법

게임은 숫자 몇 개와 스위치 몇 개를 들고 30일을 걷는다. 선택은 그 숫자를 올리거나 내리고, 어떤 선택은 스위치를 켠다. DAY 30에 그 숫자와 스위치를 보고 고를 수 있는 엔딩이 정해진다.

- **변수:** 계속 오르내리는 숫자다. 예를 들어 인간성 50에서 시작해 리오를 도우면 65가 된다. 코드에서는 `humanity` 같은 숫자 값이다.
- **플래그:** 한 번 정해지면 남는 사실이다. 켜짐 또는 꺼짐, 또는 몇 개 중 하나다. 예를 들어 `rio_treated = true`, `liv_choice = 'HUMAN'`이다. 아이템(에코의 기억 조각, 관리자 키)도 플래그로 다룬다.
- **분기:** 선택에 따라 이후에 보이는 장면이나 선택지 자체가 달라지는 곳이다. 표에서 '분기'로 표시했다.
- **변수만:** 장면은 같고 숫자만 달라지는 선택이다. 쌓여서 엔딩에 영향을 주지만 그 자리에서 이야기가 갈리지는 않는다.
- **문턱값:** 엔딩과 진실 조건에 쓰는 기준선이다. 이 문서에서는 신뢰 60 이상을 '동료', 인간성 70 이상을 '높음', 50 이상을 '중간 이상'으로 본다.
- **EDEN 추천:** 선택마다 EDEN이 한쪽을 추천한다. 따르면 보상이 조금 더 크고, 따른 횟수가 쌓여 DAY 29\~30에 공개되는 추천 수행률이 된다.

표의 숫자(+15, -40 같은 값)는 모두 처음 잡은 값이다. 플레이 테스트를 하면서 바꾸면 되고, 바꿀 곳은 맨 아래 코드 목록 한 군데다.

## 한눈에 보기

&#91;embedded content: 에피소드별 선택 18개와 엔딩 6개\]

빨간 테두리의 두 갈림길(A 정식 등록, 8 치료 계약 서명)에서 NOA가 초기화되면 엔딩 3, 4, 6이 한꺼번에 닫힌다. 점선 칸은 장면은 같고 숫자만 쌓이는 선택이다.

## 변수 목록

숫자 변수 7개와 상태 플래그 몇 개가 게임 전체를 끌고 간다. 등급은 따로 저장하지 않고 시민가치점수에서 계산한다.

| 변수 | 코드 키 | 시작값 | 범위 | 플레이어에게 |
| --- | --- | --- | --- | --- |
| 시민가치점수 | `cvs` | 40 (F등급) | 0\~1000 | 보임 |
| CR | `cr` | 120 (상속액) | 0 이상 | 보임 |
| 위임도 | `delegation` | 0 | 0\~100 | EDEN LIFE 화면에 '편의도'로 보임 |
| 인간성 | `humanity` | 50 | 0\~100 | 숨김 |
| 인물 신뢰 | `trust.jay` 등 11명 | 제이 40, 벤·루카 30, 로빈·리오·테오 20, 이안 10, 나머지 0 | 0\~100 | 숨김, 대사로 드러남 |
| NOA 복구율 | `noa_restore` | 5 | 0\~100 | 보임 |
| EDEN LIFE 단계 | `eden_life` | 0 | 0\~3 | 보임 |
| NOA 상태 | `noa_state` | `UNREGISTERED` | `UNREGISTERED`, `HERITAGE`(상속 등록, 그대로 유지), `WIPED`(초기화) | WIPED면 NOA 목소리가 사라짐 |
| 추천 수행 | `rec_followed`, `rec_offered` | 0, 0 | 정수 | 숨김, EP5에 비율로 공개 |
| 등급 심사 동결 | `freeze_days` | 0 | 남은 일수 | 보임 |
| 진실 단계 | `truth[1..10]`, `truth_last` | 모두 false | 참·거짓 | 기록 화면에 열린 것만 보임 |

등급 경계: F 0\~99, E 100\~249, D 250\~399, C 400\~599, B 600\~799, A 800\~949, S 950 이상. 동결 중에는 점수는 움직여도 등급은 바뀌지 않는다.

매일 자동으로 바뀌는 것:

- **밤 NOA 대화:** `noa_restore` +1. NOA가 WIPED면 없음.
- **EDEN LIFE:** 단계 수만큼 `delegation`이 매일 오른다. 3단계면 하루 +3.
- **아침 추천 3개:** `rec_offered` +3, 따른 것마다 `rec_followed` +1, `cvs` +2.
- **저녁 만남:** 만난 인물의 `trust` +5. 하루에 한 명만 만날 수 있다.

## 선택표

윤리 선택 14개 가운데 7개는 이야기를 실제로 가르고, 7개는 숫자만 움직인다. 번호에 영문자가 붙은 줄(A\~D)은 바이블의 14개 밖에 있지만 분기에 꼭 필요한 선택이다. 선택지마다 한 줄이고, 'EDEN 추천'이 붙은 쪽을 고르면 `rec_offered`와 `rec_followed`가 1씩 오르고 그 선택의 CR 보상이 10% 더 붙는다. 추천이 없는 선택은 `rec_offered`도 오르지 않는다.

| # | 시점과 열리는 조건 | 선택지 | 변수 변화 | 남는 플래그 | 종류 |
| --- | --- | --- | --- | --- | --- |
| 1 | EP1 DAY 04 | 생활 데이터를 판다 (EDEN 추천) | `cr` +150, `delegation` +10, `cvs` +10 | `data_sold` | 변수만 |
| 1 |  | 팔지 않는다 | 없음. DAY 05 등록비 마련이 빠듯해진다 |  | 변수만 |
| A | EP1 DAY 05, NOA 등록 마감 | 상속 등록비 200 CR을 낸다 | `cr` -200 | `noa_state = HERITAGE` | 분기 |
| A |  | 정식 등록한다 (EDEN 추천, 무료) | `cr` +50 등록 보상, `noa_restore` = 0 고정 | `noa_state = WIPED` | 분기: 8번 서명과 같은 결과 |
| A |  | 돈이 모자라 루카가 대신 낸다 | `trust.luka` +10 | `luka_debt = 200`, `noa_state = HERITAGE` | 변수만 |
| 2 | EP2 DAY 10, AI 1대 이상 소유 | 벤의 라인을 내 AI로 대체한다 (EDEN 추천) | `cr` +400, `cvs` +60, `trust.ben` -40, `humanity` -10 | `ben_replaced` | 변수만 |
| 2 |  | 거절하고 벤과 남는다 | `trust.ben` +20, `humanity` +10 |  | 변수만 |
| 3 | EP2 | 리오의 치료비를 낸다 | `cr` -500, `trust.rio` +30, `humanity` +15 | `rio_treated` | 변수만, 숨은 에필로그 조건 |
| 3 |  | 내지 않는다 (EDEN 추천) | 없음 |  | 변수만 |
| 4 | EP2, D 이상일 때만 | 제이와 로빈의 보증인이 된다 | `cvs` -50 엔딩까지 묶임, `trust.jay` +25, `trust.robin` +30, `humanity` +10 | `jay_married` | 변수만 |
| 4 |  | 거절한다 (EDEN 추천) | `trust.jay` -10 |  | 변수만 |
| 5 | EP2 | 합법 시장만 쓴다 (EDEN 추천) | 없음 |  | 변수만 |
| 5 |  | 테오의 시장을 쓴다 | 거래 수익 1.5배, `trust.teo` +15, `trust.kai` +10. 거래마다 15% 확률로 적발: `cvs` -40, `freeze_days` = 3 | `black_market` | 변수만 |
| 6 | EP2 | 이안에게 하루를 빌려준다 (EDEN 추천) | `cr` +600, `trust.ian` +30 | `ian_day_lent` | 분기: 11번 선택이 생기고 DAY 27 장면이 길어진다 |
| 6 |  | 거절한다 | `trust.ian` -5 |  | 분기: 11번 없음 |
| 7 | EP3 DAY 12·14·16, 세 번 묻는다 | 다음 단계를 받는다 (EDEN 추천) | 1단계 `delegation` +10, 수입 ×1.2 · 2단계 +15, ×1.5 · 3단계 +20, ×1.8 | `eden_life` | 변수만, 3단계에서만 제이 대필 메시지 장면과 `trust.jay` -10 |
| 7 |  | 이번 단계를 받지 않는다 | 그 단계에서 멈춘다. 이후 다시 묻지 않는다 |  | 변수만 |
| B | EP3 경매 | 에코를 산다 | `cr` -300 | `echo_owned` | 분기: 9번이 생긴다 |
| 8 | EP3 DAY 17 | 치료 계약에 서명한다 (EDEN 추천) | `delegation` +20, `eden_life` = 3 고정, `noa_restore` = 0 고정 | `treatment_signed`, `can_walk`, `noa_state = WIPED` | 가장 큰 분기: 진실 8과 마지막 진실, 관리자 키, 엔딩 3·4·6, 숨은 에필로그가 닫힌다 |
| 8 |  | NOA를 지키고 휠체어로 남는다 | `noa_restore` +10, `humanity` +5 |  | 분기 |
| 9 | EP3, 에코를 샀을 때 | 루카에게 맡겨 조각을 살린다 | `cr` -200, `trust.luka` +10, `noa_restore` +15. 부품 구입에서 15% 확률로 적발(5번과 같은 벌칙) | `echo_fragment` (아이템) | 분기: 진실 4가 열린다 |
| 9 |  | 깨끗한 에코를 받는다 (EDEN 추천) | 에코가 일하는 AI 1대가 된다 | `echo_clean` | 분기: 진실 4가 닫힌다 |
| 10 | EP3 | 테오의 아내 AI를 완성시킨다 (EDEN 추천) | `trust.teo` +10, `humanity` -5 | `teo_ai_done` | 변수만 |
| 10 |  | 테오가 편지를 끝내게 둔다 | `trust.teo` +20, `humanity` +10 | `teo_letter` | 변수만 |
| C | EP4, 유진의 증언 직후 | 유진을 숨겨 준다 | `cr` -200, `cvs` -60, `trust.yujin` +50, `trust.kai` +15, `humanity` +10 | `yujin_hidden` | 분기: DAY 30에 동행 |
| C |  | 숨겨 주지 않는다 (EDEN 추천) | `cvs` +20 | `yujin_erased` | 분기: 엔딩 5에서만 재회 |
| 11 | EP4, `ian_day_lent`이고 진실 6이 열렸을 때 | 이안에게 사례 #0001을 말한다 | `humanity` +5. 이때 `trust.ian` 60 이상이면 +20, 아니면 -20 | `ian_state = ALLY` 또는 `BROKEN` | 분기 |
| 11 |  | 말하지 않는다 (EDEN 추천) | `trust.ian` -15 (DAY 27에 EDEN 발표로 알게 됨) | `ian_state = LEARNED_FROM_EDEN` | 분기 |
| 12 | EP4, `admin_key`를 가졌을 때 | 카이에게 키를 넘긴다 | `trust.kai` +40 | `key_holder = KAI` | 분기: 엔딩 4가 닫히고, DAY 30에 카이의 정지 시도 장면이 나온다 |
| 12 |  | 키를 내가 쥐고 간다 | `trust.kai` -10 | `key_holder = PLAYER` | 분기. EDEN 추천 없음(빈칸 안이라 EDEN이 보지 못한다) |
| 13 | EP4 | 리브를 사람으로 대한다 | `trust.liv` +30, `trust.kai` +15, `humanity` +10 | `liv_choice = HUMAN` | 분기: 엔딩 6 조건 |
| 13 |  | 리브를 EDEN에 넘긴다 (EDEN 추천) | `cr` +300, `cvs` +40, `trust.kai` -30, `humanity` -15 | `liv_choice = HANDOVER`, 리브 퇴장 | 분기 |
| 13 |  | 리브에게 진실을 말한다 | `trust.liv` +10, `humanity` +5 | `liv_choice = TRUTH` | 분기 |
| 14 | EP5 DAY 26 | 대리인의 제안을 받는다 (EDEN 추천) | `delegation` +20 | `proxy_accepted` | 분기: 엔딩 2가 열린다 |
| 14 |  | 거절한다 | `humanity` +5 | `proxy_rejected` | 분기: 숨은 에필로그 조건 |
| 14 |  | 답하기 전에 대리인에게 질문 3개를 모두 한다 | 없음 | `proxy_talked` | 엔딩 6 조건 |
| D | EP5 DAY 29, `echo_fragment`이고 NOA가 WIPED가 아닐 때 | 조각을 NOA에게 건넨다 | `noa_restore` +20 | `echo_given` | 장면 분기: NOA가 하나의 마지막 몇 달을 스스로 기억한다 |
| D |  | 건네지 않는다 | 없음 |  | 장면 분기: 주인공이 직접 말해 준다 |

선택 8은 게임 전체의 중심이다. 서명하면 걷게 되지만 진실 사다리의 위쪽 절반과 엔딩 3개가 함께 사라진다. 선택 A의 정식 등록은 같은 결과를 EP1에 미리 고르는 길이다.

## 진실 10단계 열림 조건

진실은 등급(1\~3, 6단계)과 인물·NOA(4, 5, 8단계)라는 두 갈래 열쇠로 열린다. 한 번 열린 단계는 닫히지 않는다.

| 단계 | 시점 | 열림 조건 (코드) | 함께 바뀌는 것 |
| --- | --- | --- | --- |
| 1 | EP0 DAY 00 | 자동 |  |
| 2 | DAY 05 이후 | 등급 E 이상 (`cvs >= 100`) |  |
| 3 | DAY 11 이후 | 등급 D 이상 (`cvs >= 250`) |  |
| 4 | EP3 | `echo_fragment` (선택 9에서 루카에게 맡김) |  |
| 5 | EP3 DAY 15, 루카의 수리 | `trust.luka >= 50` 그리고 `noa_state != WIPED` | `noa_restore` +25 |
| 6 | DAY 19 이후 | 등급 B 이상 (`cvs >= 600`) | 선택 11이 열릴 수 있다 |
| 7 | EP4, 유진의 증언 | `truth[6]` (사고 보고서를 들고 가야 유진이 입을 연다) | 선택 C가 열린다 |
| 8 | EP4, NOA 잠긴 영역 | `truth[4]`, `truth[5]`, `noa_state != WIPED`, `noa_restore >= 60` 모두 | `admin_key = true`, 선택 12가 열린다 |
| 9 | EP4 | 빈칸 은신처를 한 번 이상 방문해 리브를 만난다 | 선택 13이 열린다 |
| 10 | EP5 DAY 29 | 자동. 추천 수행률 `rec_followed / rec_offered × 100`을 보여 준다 |  |
| 마지막 | EP5 DAY 29 | `truth[4]`, `truth[5]`, `truth[8]` 모두 | `truth_last = true`. 아니면 NOA가 엄마 말투로 한마디만 남긴다 |

6단계가 열리지 않으면 7, 11번도 따라서 닫힌다. 등급 B에 못 오른 플레이어는 사고의 진실을 모른 채 EP5에 들어간다. 계산하면 `noa_restore`는 선택 8을 거절하고 4, 5단계를 모두 연 플레이어가 DAY 20 무렵 60을 넘는다.

## 엔딩 6개 열림 조건

DAY 30 코어실에서 조건을 만족한 엔딩만 선택지로 뜨고, 플레이어가 그중 하나를 고른다. 엔딩 1은 항상 열려 있어서, 다른 조건을 하나도 못 채우면 자동으로 1번이 된다.

| # | 엔딩 | 열림 조건 (모두 만족) | 닫히는 대표 경우 |
| --- | --- | --- | --- |
| 1 | 상위 시민 | 항상 | 없음 |
| 2 | 완벽한 행복 | `delegation >= 70`, `proxy_accepted` | 대리인 제안을 거절 |
| 3 | 다시 쓰는 세상 | `truth[1]`\~`truth[8]` 모두, `noa_restore >= 70`, 이안·제이·유진 중 2명 이상 `trust >= 60` (유진은 `yujin_hidden`일 때만 셈) | 치료 계약 서명, 등급 B 미달, 에코 조각 없음 |
| 4 | 인간의 자리 (공식) | 등급 S (`cvs >= 950`), `key_holder == PLAYER`, `humanity >= 50` | 키를 카이에게 넘김, 치료 계약 서명 |
| 5 | 빈칸 | `trust.kai >= 60`, `humanity >= 70`, 등급 무관 | 리브를 EDEN에 넘김 |
| 6 | 경계 없음 | `liv_choice == HUMAN`, `truth_last`, `proxy_talked` | 마지막 진실을 못 봄 |

엔딩 안의 변주:

- **엔딩 3:** `ben_replaced`이면 벤이 일자리를 다시 못 얻는 장면, `rio_treated`면 리오의 서류에서 문장이 사라지는 장면이 나온다.
- **엔딩 5:** 함께 사는 사람은 테오, 카이, 루카 중 `trust`가 가장 높은 사람이다. `yujin_erased`면 여기서 유진을 다시 만난다.
- **엔딩 6:** `echo_given`이면 NOA가 하나의 마지막 몇 달을 기억하는 버전이 된다.
- **DAY 30 동행:** `yujin_hidden`이면 유진, `ian_state == ALLY`면 이안이 코어실에 함께 있다. 신뢰 60 이상인 인물은 '도운 사람'의 자리에, 20 이하는 '저버린 사람'의 자리에 선다.

숨은 에필로그는 `noa_state != WIPED`, `proxy_rejected`, `rio_treated`를 모두 만족하면 어떤 엔딩이든 끝에 붙는다. 노란 수첩의 마지막 장 "너의 가치는 내가 매긴 적 없어"가 나온다.

공식 엔딩 4에 가는 가장 짧은 길은 이렇다. 선택 A에서 상속 등록, 에코를 사서 루카에게 맡기고, 루카 신뢰를 50까지 올리고, 치료 계약을 거절하고, 키를 쥐고 간다. 그러면서도 S등급까지 오르려면 순응과 벌이를 많이 해야 해서, 인간성 50을 지키는 것이 마지막 줄타기가 된다.

## 코드용 상태와 플래그 목록

아래 코드는 JavaScript(ES 모듈)이고, 리액트 상태나 저장 파일에 그대로 넣을 수 있다. 위 표와 같은 값이며, Node로 한 바퀴 돌려 엔딩 계산이 동작하는 것까지 확인했다.

```javascript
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
// 확률 적발과 조건부 효과(11번)는 applyChoice 안에서 따로 처리한다.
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

// 진실 단계 갱신 (하루 끝이나 이벤트 직후에 부르기)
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

// DAY 30에 고를 수 있는 엔딩 번호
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
```

쓰는 순서: 선택할 때 `applyChoice(state, id)`, 하루가 끝날 때 `endOfDay`와 `updateTruth`, DAY 30에 `endingUnlocks`로 열린 엔딩 번호를 받는다. 적발 확률(5번, 9번), 저녁 만남의 신뢰 +5, 유진·리브 장면의 `truth[7]`, `truth[9]`는 장면 코드에서 직접 처리한다.

## 확정된 결정

바이블에 없던 규칙을 지도를 만들며 정했고, 다연이 2026-12-11에 모두 확정했다. 위 표와 코드는 이 결정을 따른다.

- **카이에게 키를 넘긴 뒤:** DAY 30에 카이가 EDEN 정지를 시도하는 장면이 나오고, 그 결과는 엔딩 3과 5의 장면 안에 녹인다. 여섯 엔딩 밖에 'EDEN이 멈추는' 결말을 따로 만들지 않는다.
- **DAY 05 정식 등록:** 무료로 NOA를 정식 등록(=초기화)하는 선택지를 둔다. 치료 계약과 같은 결과를 EP1에서 미리 고르는 길이다.
- **등록비가 모자랄 때:** 루카가 대신 내고 빚 200 CR이 남는다. 게임 오버는 없다.
- **등급 B 미만:** 진실 6, 7과 선택 11이 닫힌다. 사고의 진실을 모르는 채로 끝나는 것도 결말의 일부다.
- **엔딩 1:** 등급이 A 미만이어도 열려 있고, 장면은 도달한 등급의 층에서 찍는다.
- **치료 계약을 거절한 플레이어의 걷기:** 게임 안에서는 걷지 못한다. 엔딩 4에서 치료가 등급과 상관없어질 때 다시 걸을 길이 열린다.
- **낡은 팔찌:** 바이블에 쓰임이 없어서 플래그를 만들지 않는다.
