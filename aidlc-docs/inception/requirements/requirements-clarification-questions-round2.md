# Requirements Clarification Questions (Round 2) — 테이블오더 서비스

C5 답변 번복으로 새로운 개념(간이 웹 POS, [mmdd]-[sequence] 주문번호, 테이블 이동, 병합 결제, 테이블:주문 1:N)이 도입되었습니다.
`constraints.md`에서 "POS 시스템 연동" 제외가 삭제되어 **간이 웹 POS는 범위에 포함**됩니다. 단, **실제 결제 처리(카드/현금/PG/영수증/환불)는 여전히 제외**됩니다.

이 둘 사이의 충돌과 세부 동작을 확정하기 위한 마지막 질문입니다. 각 `[Answer]:` 뒤에 알파벳을 적어주세요.

---

## Clarification 2-1: "병합 결제" / POS "완료 처리"의 의미 (결제 제외와의 충돌)
실제 결제 기능은 제외인데 "병합 결제"가 언급되었습니다. POS의 "완료/정산" 동작을 어떻게 정의할까요?

A) 금전 처리 없는 **"정산 완료(이용 완료) 마킹"** 만 수행 — 해당 테이블/주문들을 "완료" 상태로 전환하고 현재 목록에서 비우며 과거 이력으로 이동. 합계 금액은 표시만 함 (실제 카드/현금 처리는 없음). "병합 결제"는 여러 테이블의 주문을 하나로 묶어 한 번에 완료 처리하는 것을 의미

B) 위 A와 동일하되, 금액 입력/거스름돈 계산 등 간단한 현금 정산 보조 UI도 포함

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Clarification 2-2: 주문번호 [mmdd]-[sequence] 채번 범위와 리셋
sequence는 어떤 단위로 증가하고 언제 리셋될까요?

A) 매장 단위 + 일자별 리셋 — 매장마다 매일 0001부터 (예: 0619-0001, 0619-0002 ... 다음날 0620-0001)

B) 전역(모든 매장 공통) + 일자별 리셋

C) 매장 단위 + 리셋 없음(일자 표기는 하되 sequence는 계속 누적)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Clarification 2-3: 테이블 이동(Move) 동작 범위 (MVP 포함 여부)
"유저가 테이블을 옮길 수 있어야 한다"를 어떻게 처리할까요?

A) MVP 포함 — POS에서 특정 주문(또는 테이블의 전체 주문)을 다른 테이블로 재배정. 주문의 소속 테이블이 변경됨

B) MVP 포함하되 테이블 단위 전체 이동만 (개별 주문 이동은 제외)

C) MVP 제외 — 이번 범위에서는 구현하지 않음 (향후 과제)

X) Other (please describe after [Answer]: tag below)

[Answer]: B, 음식을 주문하는 유저가 직접 주문을 옮길수는 없고 POS 에서 수정할 수 있도록 할거야

## Clarification 2-4: 테이블 병합(Merge) 동작 범위 (MVP 포함 여부)
"병합 결제"를 위한 테이블 병합을 어떻게 처리할까요?

A) MVP 포함 — POS에서 여러 테이블을 선택해 하나의 정산 그룹으로 묶어 합계 표시 후 한 번에 완료 처리

B) MVP 제외 — 이번 범위에서는 구현하지 않음 (향후 과제)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Clarification 2-5: 세션(이용 완료)과 POS 완료 처리의 관계
원문의 "테이블 세션 종료(이용 완료)" 개념과 POS "완료 처리"를 어떻게 연결할까요?

A) 동일 개념으로 통합 — POS에서 "완료/정산"을 누르면 그것이 곧 세션 종료(이용 완료)이며, 해당 세션 주문들이 과거 이력으로 이동하고 테이블 현재 목록/합계가 0으로 리셋됨

B) 별개 개념으로 분리 — POS 완료 처리와 세션 종료를 각각 따로 관리

X) Other (please describe after [Answer]: tag below)

[Answer]: A
