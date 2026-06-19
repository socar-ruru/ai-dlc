# User Stories — 생성 계획 (Story Generation Plan)

본 계획은 확정 요구사항(`aidlc-docs/inception/requirements/requirements.md`)을 사용자 중심 스토리로 변환하기 위한 방법론과 절차를 정의합니다.
아래 **A. 질문**에 먼저 답해 주세요(각 `[Answer]:` 뒤에 알파벳). 답변 확인 후 **B. 실행 체크리스트**를 진행합니다.

---

## A. 계획 확정을 위한 질문

## Question 1: 스토리 분해 방식
사용자 스토리를 어떤 기준으로 구조화할까요?

A) Persona-Based — 페르소나(고객 / 매장 운영자)별로 묶고, 그 안에서 기능 그룹화

B) Feature-Based — 기능(메뉴/장바구니/주문/세션/테이블관리/POS운영)별로 묶음

C) User Journey-Based — 사용자 흐름(고객 주문 여정, 운영자 운영 여정)순으로 배열

D) Hybrid — Persona로 1차 그룹, 내부는 Journey 순서 (권장)

X) Other (please describe after [Answer]: tag below)

[Answer]: D

## Question 2: 페르소나 범위
페르소나를 어떻게 정의할까요? (요구사항상 식별되는 후보: 고객/식사자, 매장 운영자(POS 사용자))

A) 2개 — 고객(Diner) + 매장 운영자(Operator, 등록·메뉴관리·POS운영 모두 수행)

B) 3개 — 고객(Diner) + 매장 관리자(Admin: 테이블/메뉴 등록·설정) + POS 운영 직원(Staff: 실시간 주문/완료 처리)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3: 수용 기준(Acceptance Criteria) 형식
각 스토리의 수용 기준을 어떤 형식으로 작성할까요?

A) Given/When/Then (BDD 스타일) — 테스트 자동화와 매핑 용이 (권장)

B) 체크리스트형 (조건 나열식)

C) 둘 혼합 (핵심 시나리오는 GWT, 부가 조건은 체크리스트)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4: 스토리 입도(Granularity)
스토리 크기를 어느 수준으로 할까요?

A) 기능 단위의 적당한 크기 — 화면/기능 1개 ≈ 스토리 1개 (권장, INVEST 균형)

B) 잘게 분해 — 세부 동작별로 다수의 작은 스토리

C) 에픽+하위 스토리 — 에픽으로 묶고 그 아래 세부 스토리

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5: 비범위(제외) 명시 포함 여부
PoC 제외 사항(주문 상태 추적, 결제, 인증 등)을 스토리 문서에 "Out of Scope/Non-Goals" 섹션으로 명시할까요?

A) 예 — 혼선 방지를 위해 명시 (권장)

B) 아니오 — requirements.md로 충분, 스토리에는 미포함

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## B. 실행 체크리스트 (답변 승인 후 진행)

### 페르소나
- [x] `personas.md` 생성 — 답변(Q2)대로 페르소나 정의(역할/목표/사용 맥락/주요 행동/페인포인트)

### 스토리 구조화
- [x] 답변(Q1) 분해 방식에 따라 스토리 그룹 구성 (Hybrid: 페르소나 그룹 + Journey 순서)
- [x] 답변(Q4) 입도에 맞춰 스토리 도출 (기능 단위)
- [x] 고객 스토리 도출: US-D1~D5 (QR 접속, 메뉴, 장바구니, 주문생성, 세션 내역)
- [x] 운영자/POS 스토리 도출: US-O1~O9 (메뉴관리, 테이블등록/QR, 모니터링, 상세, 삭제, 완료/정산, 이동, 병합, 과거내역)
- [x] 주문번호 채번(매장·일자별) 등 도메인 규칙을 관련 스토리 수용 기준에 반영 (US-D4)

### 수용 기준 & 품질
- [x] 답변(Q3) 형식으로 각 스토리에 수용 기준 작성 (Given/When/Then)
- [x] INVEST 기준 충족 점검 (문서 말미 요약)
- [x] 페르소나 ↔ 스토리 매핑 테이블 작성
- [x] (PBT Partial) 금액 계산/채번/직렬화 등 속성 검증 후보 스토리 ⚙️PBT 표시
- [x] 답변(Q5)에 따라 Out of Scope 섹션 포함

### 산출물
- [x] `aidlc-docs/inception/user-stories/stories.md`
- [x] `aidlc-docs/inception/user-stories/personas.md`
- [x] `aidlc-state.md` 진행 상태 갱신
