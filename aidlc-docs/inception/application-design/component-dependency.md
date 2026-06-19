# Component Dependency — 모두의 테이블오더

## 1. 백엔드 모듈 의존 매트릭스
(행이 열에 의존)

| ↓의존 \ →대상 | Catalog | CustomerContext | Ordering | TableSession | OperatorConsole | Common | Sse |
|---|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| **Catalog** | — | | | | | ● | |
| **CustomerContext** | | — | | ●(세션참조) | | ● | |
| **Ordering** | ●(메뉴/가격 검증) | ●(컨텍스트 참조) | — | ●(세션 보장) | | ●(채번) | ●(브로드캐스트) |
| **TableSession** | | | ●(세션 주문 조회) | — | | ●(토큰) | ●(알림) |
| **OperatorConsole** | | ●(가이드) | ●(주문/상태) | ●(완료/이동/병합) | — | ● | ●(SSE) |
| **Common** | | | | | | — | |
| **Sse** | | | | | | | — |

- 순환 의존 회피: Ordering↔TableSession은 Ordering이 TableSession.ensureActiveSession 호출(단방향). TableSession은 Order 조회를 위해 Ordering의 조회 인터페이스(또는 공유 리포지토리)를 사용 — 인터페이스 경유로 결합도 최소화(상세 Functional Design에서 확정).

## 2. 통신 패턴
- **REST (동기)**: 고객/운영자 SPA ↔ 백엔드 (CRUD, 주문 생성, 세션 작업).
- **SSE (서버→클라이언트 단방향)**:
  - `customer:{tableId}` — 주문 상태 변경, 직원 호출 응답.
  - `operator:{storeId}` — 신규 주문, 상태 변경, 직원 호출 수신.
- **DB (TypeORM)**: 모든 모듈 → MySQL (모듈별 엔티티/리포지토리).

## 3. 데이터 흐름 (텍스트)
```
[고객 SPA]
  QR스캔 → /qr/verify(TableSession) → 온보딩 → /context(CustomerContext)
  메뉴   → GET /menu?lang(Catalog)
  주문   → POST /orders(Ordering) → ensureSession(TableSession) → next#(Common) → DB
                                  → publish operator:{store}(Sse)
  상태   ← SSE customer:{table} ← OperatorConsole.changeOrderStatus
  호출   → POST staff-call(OperatorConsole) → publish operator:{store}
         ← SSE customer:{table}(응답)

[운영자 콘솔 SPA]
  대시보드 ← SSE operator:{store} + GET /operator/dashboard
  상태변경 → POST status(OperatorConsole) → publish customer:{table}
  완료/이동/병합 → TableSession(complete/move/mergeSettle) → DB → publish
  메뉴/태그/번역/테이블 → Catalog/TableSession(admin)
```

## 4. 프론트 ↔ 백엔드 매핑
| 프론트 영역 | 주요 백엔드 |
|---|---|
| 고객 온보딩/메뉴/주문/상태/호출 | CustomerContext, Catalog, Ordering, TableSession, OperatorConsole(SSE) |
| 운영자 대시보드/상태/호출/완료/이동/병합/이력 | OperatorConsole, TableSession, Ordering |
| 관리자 메뉴/태그/펫/테이블 | Catalog, TableSession |

## 5. Mermaid 컴포넌트 다이어그램

```mermaid
flowchart LR
    CustSPA["고객 SPA"]
    OpSPA["운영자 콘솔 SPA"]

    subgraph BE["NestJS 백엔드"]
        Catalog["CatalogModule"]
        Ctx["CustomerContextModule"]
        Ord["OrderingModule"]
        Tbl["TableSessionModule"]
        Op["OperatorConsoleModule"]
        Sse["SseModule"]
        Com["CommonModule"]
    end
    DB[("MySQL")]

    CustSPA -->|REST| Ctx
    CustSPA -->|REST| Catalog
    CustSPA -->|REST| Ord
    CustSPA -->|REST| Tbl
    CustSPA -->|SSE customer| Sse
    OpSPA -->|REST| Op
    OpSPA -->|REST| Tbl
    OpSPA -->|REST| Catalog
    OpSPA -->|SSE operator| Sse

    Ord --> Tbl
    Ord --> Catalog
    Ord --> Ctx
    Ord --> Com
    Ord --> Sse
    Op --> Tbl
    Op --> Ord
    Op --> Ctx
    Op --> Sse
    Tbl --> Com
    Tbl --> Sse
    Catalog --> DB
    Ctx --> DB
    Ord --> DB
    Tbl --> DB
    Op --> DB

    style CustSPA fill:#BBDEFB,stroke:#1565C0,color:#000
    style OpSPA fill:#BBDEFB,stroke:#1565C0,color:#000
    style BE fill:#C8E6C9,stroke:#2E7D32,color:#000
    style DB fill:#FFE0B2,stroke:#E65100,color:#000
    linkStyle default stroke:#333,stroke-width:1px
```
