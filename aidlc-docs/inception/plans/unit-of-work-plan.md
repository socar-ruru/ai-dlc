# Units Generation — 분해 계획 (Unit of Work Plan)

Application Design 기반으로 시스템을 구현 단위(Unit of Work)로 분해하기 위한 계획입니다.
배포 모델은 **모놀리식 단일 앱**(Q4=B)이므로 단위는 "독립 배포 서비스"가 아니라 **단일 배포 내 논리 모듈/개발 단위**입니다.

먼저 **A. 질문**에 답해 주세요(각 `[Answer]:` 뒤에 알파벳). 답변 확인 후 **B. 체크리스트**로 단위 산출물을 생성합니다.

---

## A. 분해 확정을 위한 질문

## Question 1: 단위 개수/경계
Application Design의 5개 모듈을 그대로 5개 개발 단위로 둘까요?

A) **5개 단위** = Catalog & Menu / Customer Context & Accessibility / Ordering / Table & Session Ops / Operator Console & Realtime (권장, 모듈=단위 일관)

B) 더 묶기 (예: Ordering+TableSession 통합)

C) 더 나누기 (예: 메뉴 관리 vs 고객 조회 분리)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2: 코드 디렉토리 구조 (Greenfield, 통합 단일 앱)
워크스페이스 루트의 코드 구조를 어떻게 둘까요?

A) 단일 저장소 단순 구조: `/backend`(NestJS, 모듈별 폴더) + `/frontend-customer` + `/frontend-operator`. 백엔드가 두 SPA 빌드 산출물 서빙 (권장)

B) yarn/npm workspaces 모노레포(`packages/backend`, `packages/frontend-customer`, `packages/frontend-operator`, `packages/shared`)

C) 백엔드 프로젝트 내부에 프론트엔드 디렉토리 포함

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 3: 프론트엔드의 단위 귀속
프론트엔드 화면을 단위에 어떻게 귀속할까요?

A) 백엔드 5개 단위 기준으로 구성하고, 각 단위가 **자신의 백엔드 + 관련 프론트 화면**을 함께 포함 (수직 슬라이스) (권장)

B) 프론트엔드를 별도 단위(고객 SPA / 운영자 SPA)로 분리해 총 7개 단위

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4: 단위 구현(Construction) 순서
의존 관계에 따른 구현 순서를 어떻게 할까요?

A) 의존 기반 순차: ① Catalog → ② Customer Context → ③ Ordering → ④ Table & Session Ops → ⑤ Operator Console & Realtime (기반→소비) (권장)

B) 다른 순서 (please describe after [Answer]: tag below)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## B. 산출물 생성 체크리스트 (답변 승인 후 진행)

- [x] `unit-of-work.md` — 단위 정의/책임/포함 모듈·화면 + (Greenfield) 코드 조직 전략(디렉토리 구조)
- [x] `unit-of-work-dependency.md` — 단위 간 의존 매트릭스 + 구현 순서
- [x] `unit-of-work-story-map.md` — 스토리(US-C/A/S/M) → 단위 매핑(전 스토리 귀속 확인)
- [x] 단위 경계/의존 검증, 모든 스토리 배정 확인 (28건 전부 배정 ✅)
