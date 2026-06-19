# Application Design — 설계 계획 (Plan)

본 계획은 요구사항 v2와 스토리(US-C/A/S/M)를 기반으로 **고수준 컴포넌트·서비스·의존 관계**를 설계하기 위한 절차입니다.
(상세 비즈니스 로직은 이후 Functional Design(단위별)에서 다룹니다.)

먼저 **A. 질문**에 답해 주세요(각 `[Answer]:` 뒤에 알파벳). 답변 확인 후 **B. 체크리스트**로 설계 산출물을 생성합니다.

---

## A. 설계 확정을 위한 질문

## Question 1: 백엔드 모듈 경계
NestJS 백엔드 모듈을 예비 단위 후보(Catalog & Menu / Customer Context & Accessibility / Ordering / Table & Session Ops / Operator Console & Realtime) 기준으로 구성할까요?

A) 단위 = NestJS 모듈 **1:1** 구성 (권장, 단위 분해와 일관)

B) 더 세분화 (예: 메뉴/태그/번역 분리, 세션/이동/병합 분리)

C) 더 통합 (예: 주문+세션을 하나로)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2: 고객 컨텍스트 저장 위치 & 응대 가이드 생성
고객 컨텍스트(언어/접근성/상황)는 직원 응대 가이드 생성을 위해 서버가 알아야 합니다. 어떻게 처리할까요?

A) **서버에 테이블 세션과 함께 저장** + 화면 UI 적응은 클라이언트가 컨텍스트를 읽어 처리, **응대 가이드는 서버가 컨텍스트로부터 생성** (권장)

B) 클라이언트 로컬에만 저장하고 주문/호출 시점에만 서버로 전달 (응대 가이드도 그 시점 데이터로 생성)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3: 프론트엔드 앱 구성
고객용과 운영자(직원+관리자) 콘솔을 어떻게 구성할까요?

A) **두 개의 분리된 SPA**(고객 SPA / 운영자 콘솔 SPA), 백엔드가 둘 다 정적 서빙 (권장: 관심사·번들 분리)

B) 단일 SPA에 역할별 라우트(/ , /console)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4: 실시간(SSE) 채널 구성
실시간은 운영자 콘솔(신규 주문)과 고객(상태 변경·직원 호출 응답) 양쪽에 필요합니다.

A) **두 종류 SSE 엔드포인트** — 운영자: 매장 단위 주문/상태 스트림 / 고객: 테이블 단위 상태·호출 응답 스트림 (권장)

B) 운영자만 SSE, 고객 화면은 폴링으로 상태 확인

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5: 데이터 접근 패턴(ORM)
MySQL 접근 방식은 무엇으로 할까요?

A) **TypeORM** (NestJS 친화, 엔티티/리포지토리 패턴) (권장)

B) Prisma

C) Knex/쿼리빌더 또는 raw SQL

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## B. 산출물 생성 체크리스트 (답변 승인 후 진행)

- [x] `components.md` — 컴포넌트 정의/책임/인터페이스 (프론트 컴포넌트 영역 + 백엔드 모듈)
- [x] `component-methods.md` — 컴포넌트별 메서드 시그니처/입출력(상세 비즈니스 규칙은 Functional Design)
- [x] `services.md` — 서비스 정의/책임/오케스트레이션(주문 생성, 세션 완료, 이동/병합, 응대 가이드 생성, SSE 브로드캐스트)
- [x] `component-dependency.md` — 의존 매트릭스/통신 패턴/데이터 흐름(REST·SSE)
- [x] `application-design.md` — 위 문서 통합 + 아키텍처 개요(레이어/모듈/SPA)
- [x] 설계 완전성·일관성 검증 (스토리 US-C/A/S/M 커버리지 매핑)
