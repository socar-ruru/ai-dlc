# Execution Plan — 모두의 테이블오더 (Context Table Order)

## 1. Detailed Analysis Summary

### Change Impact Assessment (Greenfield 신규 구축)
- **User-facing changes**: Yes — 고객 웹UI(온보딩/메뉴/주문/상태/호출) + 직원·관리자 통합 콘솔 신규.
- **Structural changes**: Yes — 신규 시스템 아키텍처(NestJS 백엔드 + React SPA 2종 + MySQL).
- **Data model changes**: Yes — 매장/테이블/세션/메뉴(다국어·태그)/주문/주문이력/고객컨텍스트/요청로그/호출 신규 스키마.
- **API changes**: Yes — 전체 신규 REST + SSE 엔드포인트.
- **NFR impact**: Yes — 접근성(다국어·큰글씨·고대비·시각중심), 실시간성(SSE 2초), 프라이버시(민감정보 비노출), PBT(Partial).

### Risk Assessment
- **Risk Level**: **Medium** — 컴포넌트 다수·실시간·세션 상태 전이·이동/병합으로 로직 복잡도 있음. 다만 PoC·로컬·인증 없음·쉬운 롤백.
- **Rollback Complexity**: Easy (로컬 PoC, 외부 의존 없음)
- **Testing Complexity**: Moderate (세션/채번/이동/병합/컨텍스트 매핑 로직 + SSE)

## 2. Workflow Visualization

### Mermaid Diagram

```mermaid
flowchart TD
    Start(["User Request"])

    subgraph INCEPTION["INCEPTION PHASE"]
        WD["Workspace Detection<br/><b>COMPLETED</b>"]
        RE["Reverse Engineering<br/><b>SKIP</b>"]
        RA["Requirements Analysis<br/><b>COMPLETED</b>"]
        US["User Stories<br/><b>COMPLETED</b>"]
        WP["Workflow Planning<br/><b>IN PROGRESS</b>"]
        AD["Application Design<br/><b>EXECUTE</b>"]
        UG["Units Generation<br/><b>EXECUTE</b>"]
    end

    subgraph CONSTRUCTION["CONSTRUCTION PHASE"]
        FD["Functional Design<br/><b>EXECUTE</b>"]
        NFRA["NFR Requirements<br/><b>EXECUTE</b>"]
        NFRD["NFR Design<br/><b>EXECUTE</b>"]
        ID["Infrastructure Design<br/><b>SKIP</b>"]
        CG["Code Generation<br/><b>EXECUTE</b>"]
        BT["Build and Test<br/><b>EXECUTE</b>"]
    end

    subgraph OPERATIONS["OPERATIONS PHASE"]
        OPS["Operations<br/><b>PLACEHOLDER</b>"]
    end

    Start --> WD
    WD --> RA
    RA --> US
    US --> WP
    WP --> AD
    AD --> UG
    UG --> FD
    FD --> NFRA
    NFRA --> NFRD
    NFRD --> CG
    CG --> BT
    BT --> OPS
    BT --> End(["Complete"])

    style WD fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style US fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style WP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style CG fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BT fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style AD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style UG fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style FD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style NFRA fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style NFRD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style RE fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style OPS fill:#FFF59D,stroke:#F57F17,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style INCEPTION fill:#BBDEFB,stroke:#1565C0,stroke-width:3px,color:#000
    style CONSTRUCTION fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px,color:#000
    style OPERATIONS fill:#FFF59D,stroke:#F57F17,stroke-width:3px,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000

    linkStyle default stroke:#333,stroke-width:2px
```

### Text Alternative
```
INCEPTION PHASE
- Workspace Detection ....... COMPLETED
- Reverse Engineering ....... SKIP (greenfield)
- Requirements Analysis .... COMPLETED
- User Stories ............. COMPLETED
- Workflow Planning ........ IN PROGRESS
- Application Design ....... EXECUTE
- Units Generation ........ EXECUTE

CONSTRUCTION PHASE (per-unit loop)
- Functional Design ....... EXECUTE
- NFR Requirements ........ EXECUTE
- NFR Design .............. EXECUTE
- Infrastructure Design ... SKIP (local Docker Compose only)
- Code Generation ......... EXECUTE (always)
- Build and Test .......... EXECUTE (always)

OPERATIONS PHASE
- Operations .............. PLACEHOLDER
```

## 3. Phases to Execute

### 🔵 INCEPTION PHASE
- [x] Workspace Detection (COMPLETED)
- [x] Reverse Engineering (SKIPPED — greenfield, 기존 코드 없음)
- [x] Requirements Analysis (COMPLETED — v2 접근성 중심)
- [x] User Stories (COMPLETED — 페르소나 7 / 스토리 28)
- [x] Workflow Planning (IN PROGRESS)
- [ ] **Application Design — EXECUTE**
  - **Rationale**: 신규 컴포넌트/서비스 다수(고객 SPA, 운영자 콘솔, 백엔드 도메인 서비스)와 서비스 계층·컴포넌트 의존 정의 필요.
- [ ] **Units Generation — EXECUTE**
  - **Rationale**: 시스템을 구현 가능한 단위로 분해 필요. 예비 단위 후보(§5).

### 🟢 CONSTRUCTION PHASE (각 단위별 반복)
- [ ] **Functional Design — EXECUTE**
  - **Rationale**: 신규 데이터 모델 + 복잡 비즈니스 로직(세션 라이프사이클, 주문번호 채번, 이동/병합, 고객 컨텍스트→응대 가이드 매핑). PBT-01 속성 식별 포함.
- [ ] **NFR Requirements — EXECUTE**
  - **Rationale**: 접근성·실시간(SSE 2초)·프라이버시 NFR 정리 + PBT 프레임워크(fast-check) 선정(PBT-09). 기술 스택은 확정되어 경량 진행.
- [ ] **NFR Design — EXECUTE**
  - **Rationale**: SSE 실시간 패턴, 접근성 구현 패턴(다국어/큰글씨/고대비/시각중심), 컨텍스트→가이드 매핑 설계.
- [ ] **Infrastructure Design — SKIP**
  - **Rationale**: 로컬 Docker Compose PoC, 클라우드 리소스 없음. Compose 구성은 Code Generation/Build & Test에서 다룸.
- [ ] **Code Generation — EXECUTE (ALWAYS)**
  - **Rationale**: 구현 계획 + 코드/테스트 생성.
- [ ] **Build and Test — EXECUTE (ALWAYS)**
  - **Rationale**: 빌드·단위·주요 API 통합 테스트(Q11=B), PBT(Partial) 포함.

### 🟡 OPERATIONS PHASE
- [ ] Operations — PLACEHOLDER (향후 확장)

## 4. 단계별 적응 깊이 (Adaptive Detail)
- Functional Design: 표준~상세 (세션/채번/이동/병합/컨텍스트 매핑은 상세, 단순 CRUD는 간결).
- NFR Requirements/Design: 경량 (접근성·SSE·PBT 중심; Security/Resiliency 미적용으로 범위 축소).

## 5. 예비 단위(Units) 후보 — Units Generation에서 확정
1. **Catalog & Menu** — 메뉴/카테고리/다국어 텍스트/태그(재료·알러지·맵기·식이·먹는법)/펫 옵션·매장 안내 관리 + 고객 메뉴 조회 (US-C3, US-M1~M3, US-A1/A5)
2. **Customer Context & Accessibility** — 상황 선택 온보딩, 고객 컨텍스트 저장, 컨텍스트→응대 가이드 매핑, 접근성 모드 적용 (US-C2, US-A1~A5, US-S3)
3. **Ordering** — 장바구니/옵션, 주문 생성, 주문번호 채번, 주문 내역(세션 스코프·공유) (US-C4~C7)
4. **Table & Session Ops** — 테이블 등록/QR, 세션 라이프사이클, 완료/정산, 테이블 이동, 병합 정산, 과거 이력 (US-C1, US-M4, US-S8~S11)
5. **Operator Console & Realtime** — SSE 대시보드, 주문 상태 수동 변경, 직원 호출/응답, 응대 가이드 표시, 서비스 체크리스트, 주문 삭제, 요청 로그 (US-C6/C8, US-S1~S7, US-M5)

> 단위 간 의존: 1·2 → 3 → 4·5 (메뉴/컨텍스트가 주문의 입력, 주문이 세션/콘솔의 입력). 정확한 의존/순서는 Units Generation에서 확정.

## 6. Estimated Timeline
- **Total Stages to Execute**: INCEPTION 2(AppDesign, Units) + CONSTRUCTION per-unit(FD/NFRA/NFRD/CG) × 단위 수 + Build&Test 1.
- **Estimated Duration**: PoC 기준 (정확 추정은 Units Generation 후).

## 7. Success Criteria
- **Primary Goal**: "상황 선택 → 메뉴 경험 변화 → 직원 응대 가이드 생성" 핵심 흐름이 동작하는 접근성 중심 테이블오더 PoC.
- **Key Deliverables**: 고객 SPA, 운영자 콘솔 SPA, NestJS 백엔드(REST+SSE), MySQL 스키마+시드, 단위/통합 테스트(+PBT Partial), Docker Compose 실행.
- **Quality Gates**: 빌드 0 에러, lint 0, 테스트 통과, 접근성 모드 동작, SSE 2초 이내, 직원 화면 민감정보 비노출.
