# Application Design (통합) — 모두의 테이블오더 (Context Table Order)

> 본 문서는 `components.md`, `component-methods.md`, `services.md`, `component-dependency.md`를 통합한 고수준 설계 개요입니다.
> 상세 비즈니스 로직/데이터 모델은 Functional Design(단위별, CONSTRUCTION)에서 확정합니다.

## 1. 아키텍처 개요

- **스타일**: 모놀리식 통합 단일 앱 — NestJS 백엔드가 두 개의 React SPA(고객/운영자)를 정적 서빙 + REST/SSE 제공.
- **레이어**: SPA(View) → REST/SSE(Controller) → Service(오케스트레이션) → Repository/Entity(TypeORM) → MySQL.
- **실시간**: SSE 2종 채널(`customer:{tableId}`, `operator:{storeId}`), 인메모리 RealtimeBus.
- **확정 결정**: 모듈=단위 1:1(Q1=A) · 컨텍스트 서버 저장+서버 응대가이드 생성(Q2=A) · 분리 SPA 2개(Q3=A) · SSE 2종(Q4=A) · TypeORM(Q5=A).

```
+------------------+        +-----------------------+
|   고객 SPA       |        |   운영자 콘솔 SPA     |
| (온보딩/메뉴/    |        | (대시보드/상태/호출/  |
|  주문/상태/호출) |        |  완료/이동/병합/관리) |
+---------+--------+        +-----------+-----------+
          | REST / SSE(customer)        | REST / SSE(operator)
          v                             v
+-------------------------------------------------------+
|                NestJS 백엔드 (모놀리식)               |
|  Catalog | CustomerContext | Ordering | TableSession  |
|          | OperatorConsole | Sse | Common             |
+------------------------+------------------------------+
                         | TypeORM
                         v
                     +--------+
                     | MySQL  |
                     +--------+
```

## 2. 컴포넌트 요약
- **백엔드 5개 모듈(=단위)**: Catalog & Menu / Customer Context & Accessibility / Ordering / Table & Session Ops / Operator Console & Realtime + 공통(Sse, Common, Database).
- **고객 SPA**: Onboarding, Menu, Cart/Option, OrderConfirm, OrderStatus, SessionHistory, StaffCall + Accessibility/Language Provider.
- **운영자 콘솔 SPA**: Dashboard(SSE), StatusControl, ResponseGuide, ServiceChecklist, StaffCallInbox, Move/Merge, History, MenuAdmin, Tag/Pet/Notice Admin, TablesAdmin(QR).
- 상세: `components.md`.

## 3. 핵심 서비스/오케스트레이션
- **OrderService**: 세션 보장 → 채번 → 금액 계산 → 영속 → 운영자 SSE.
- **TableSessionService**: 세션 완료(이력 이동+리셋), 이동, 병합 정산.
- **OperatorService**: 상태 변경(→고객 SSE), 직권 삭제, 체크리스트(마지막=세션 완료).
- **StaffCallService**: 호출/응답(양방향 SSE).
- **ResponseGuideService**: 컨텍스트→비민감 응대 가이드(결정성, ⚙️PBT).
- **NumberingService / TokenService**: 채번·QR 토큰(⚙️PBT round-trip/invariant).
- 상세: `services.md`.

## 4. 의존/통신
- 단방향 의존(순환 회피), REST(동기) + SSE(단방향) + TypeORM.
- 상세 매트릭스/다이어그램: `component-dependency.md`.

## 5. 횡단 관심사
- **접근성**: Language/Accessibility Provider로 다국어·큰글씨·고대비·시각중심 전역 적용.
- **프라이버시**: 응대 가이드는 서버에서 비민감 메시지로만 생성·노출(장애명 등 미포함).
- **테스트(PBT Partial)**: 금액 계산(invariant), 채번(invariant/유일성), 토큰(round-trip), 컨텍스트→가이드(결정성), 직렬화(round-trip).

## 6. 설계 완전성 — 스토리 커버리지
| 스토리 그룹 | 담당 컴포넌트/서비스 |
|---|---|
| US-C1 접속 | TableSession(QR verify) + 고객 SPA |
| US-C2 온보딩 | CustomerContext + Onboarding |
| US-C3 메뉴판 | Catalog + MenuBrowse |
| US-C4 장바구니/옵션 | (클라이언트) + OrderService.calcTotal |
| US-C5 주문 | OrderService + NumberingService |
| US-C6 상태 | OperatorService + OrderStatusView(SSE) |
| US-C7 세션 내역 | OrderService.getCurrentSessionOrders |
| US-C8 호출 | StaffCallService(양방향 SSE) |
| US-A1~A5 | Language/Accessibility Provider + ResponseGuideService |
| US-S1~S2 | OperatorService(Dashboard/Status) + RealtimeService |
| US-S3 | ResponseGuideService |
| US-S4/S8 | OperatorService(Checklist)→TableSessionService(complete) |
| US-S5 | StaffCallService |
| US-S6 | OperatorService.deleteOrder |
| US-S7/M5 | RequestLog |
| US-S9/S10 | TableSessionService(move/mergeSettle) |
| US-S11 | TableSessionService.getHistory |
| US-M1~M4 | CatalogService / TableSessionService(admin) |

→ 전 스토리(US-C/A/S/M) 커버 확인.
