# Requirements Verification Questions — 테이블오더 서비스

요구사항 문서(`requirements/table-order-requirements.md`, `requirements/constraints.md`)는 기능 명세가 상세합니다.
아래는 구현 단계로 넘어가기 위해 **반드시 확정해야 하는 기술/아키텍처/범위 결정**과 **AI-DLC extension opt-in** 질문입니다.

각 질문의 `[Answer]:` 태그 뒤에 알파벳(예: `A`)을 적어주세요. 보기 중 맞는 것이 없으면 마지막 `Other`를 선택하고 설명을 적어주세요.
모두 작성하신 뒤 "완료" 또는 "done" 이라고 알려주시면 분석 후 다음 단계로 진행합니다.

---

## A. 기술 스택 & 아키텍처

## Question 1
백엔드 서버는 어떤 언어/프레임워크로 구현할까요?

A) Node.js + TypeScript (NestJS)

B) Node.js + TypeScript (Express)

C) Kotlin + Spring Boot

D) Python + FastAPI

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
고객용/관리자용 프론트엔드(브라우저 웹UI)는 어떤 방식으로 구현할까요?

A) React + TypeScript (SPA)

B) Vue + TypeScript (SPA)

C) 서버 사이드 렌더링 (Next.js 등)

D) 순수 HTML/CSS/JS (프레임워크 없음, 최소 구성)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
데이터 저장소(매장/메뉴/주문/주문이력/세션)는 무엇을 사용할까요?

A) 관계형 DB - PostgreSQL

B) 관계형 DB - MySQL

C) NoSQL 문서형 - MongoDB

D) 경량/임베디드 - SQLite (로컬/PoC 용도)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 4
코드 저장소 구조는 어떻게 구성할까요? (고객FE / 관리자FE / 백엔드)

A) Monorepo (단일 저장소에 backend + frontend 패키지 분리, 예: yarn/pnpm workspaces)

B) 백엔드 + 프론트엔드 통합 단일 앱 (프론트엔드를 백엔드가 서빙)

C) 각각 별도 디렉토리, 단순 분리 (워크스페이스 도구 없이)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 5
배포/실행 환경의 목표는 무엇인가요? (인프라 설계 깊이에 영향)

A) 로컬 실행 중심 (PoC/데모, Docker Compose 정도)

B) 클라우드 (AWS) 배포 전제 — 인프라 설계 포함

C) 온프레미스 서버 배포

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## B. 기능 세부 확정

## Question 6
실시간 주문 모니터링은 요구사항에 명시된 **SSE(Server-Sent Events)** 로 확정할까요?

A) 예, SSE로 확정

B) WebSocket으로 변경

C) 폴링(주기적 조회)으로 단순화

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 7
테이블 태블릿 "비밀번호"와 자동 로그인 인증 방식은 어떻게 처리할까요?
(요구사항: 테이블 비밀번호 설정 + 1회 로그인 후 저장정보로 자동 로그인)

A) 테이블도 JWT 발급 (관리자와 동일 방식, 장기 토큰을 로컬 저장)

B) 테이블 전용 세션 토큰을 서버에서 발급/저장 (DB 세션 테이블)

C) 비밀번호는 최초 설정 검증용으로만 쓰고, 이후 테이블 식별자+세션ID로 식별

X) Other (please describe after [Answer]: tag below)

[Answer]: X, 우리는 테이블 태블릿은 사용하지 말고 QR/NFC 를 이용해서 개인 디바이스를 이용해서 진행할거라 인증/인가는 필요 없어

## Question 8
주문번호(Order Number)는 어떤 형식으로 생성할까요?

A) 매장별 일련번호 (예: 매장 내 1, 2, 3...)

B) 전역 순차 증가 ID

C) 날짜 기반 (예: 20260619-001)

X) Other (please describe after [Answer]: tag below)

[Answer]: 날짜말고 테이블번호 기반으로 주문 ID를 가져가자 (e.g. T1-001, T1-002, T2-001)

## Question 9
초기 데이터(매장, 관리자 계정, 메뉴, 테이블)는 어떻게 준비할까요?

A) DB 시드(seed) 스크립트로 샘플 데이터 제공

B) 관리자 화면을 통한 수동 등록만 지원 (메뉴 관리 기능 사용)

C) 시드 스크립트 + 관리자 화면 둘 다

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 10
메뉴 이미지는 어떻게 처리할까요? (constraints: 이미지 리사이징/최적화 제외)

A) 외부 이미지 URL만 저장 (업로드 없음)

B) 이미지 파일 업로드 + 로컬/서버 저장 (리사이징 없이 원본 보관)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 11
자동화 테스트 범위는 어느 수준으로 진행할까요?

A) 핵심 비즈니스 로직 단위 테스트 중심 (주문 생성, 세션 종료, 금액 계산 등)

B) 단위 테스트 + 주요 API 통합 테스트

C) 단위 + 통합 + E2E (프론트엔드 포함) 전체

X) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## C. AI-DLC Extension Opt-In

## Question 12: Security Extensions
이 프로젝트에 보안 extension 규칙을 강제 적용할까요?

A) Yes — 모든 SECURITY 규칙을 blocking 제약으로 강제 (프로덕션급 애플리케이션 권장)

B) No — 모든 SECURITY 규칙 생략 (PoC, 프로토타입, 실험용 프로젝트에 적합)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 13: Resiliency Extensions
이 프로젝트에 resiliency(복원력) baseline을 적용할까요?
(AWS Well-Architected 신뢰성 기둥 기반의 설계 시점 best practice. 프로덕션 인증이 아닌 "첫 초안" 수준의 방향성 가이드)

A) Yes — resiliency baseline을 방향성 best practice 및 설계 시점 가이드로 적용 (비즈니스 크리티컬 워크로드 권장)

B) No — resiliency baseline 생략 (PoC, 프로토타입, 빠른 반복이 중요한 실험용에 적합)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 14: Property-Based Testing Extension
이 프로젝트에 속성 기반 테스트(PBT) 규칙을 강제 적용할까요?

A) Yes — 모든 PBT 규칙을 blocking 제약으로 강제 (비즈니스 로직/데이터 변환/직렬화/상태 컴포넌트가 있는 프로젝트 권장)

B) Partial — 순수 함수와 직렬화 round-trip에만 PBT 적용 (알고리즘 복잡도가 제한적인 프로젝트에 적합)

C) No — 모든 PBT 규칙 생략 (단순 CRUD, UI 전용, 비즈니스 로직이 적은 얇은 통합 계층에 적합)

X) Other (please describe after [Answer]: tag below)

[Answer]: B
