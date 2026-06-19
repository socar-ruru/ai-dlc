# Unit of Work — Dependency & Sequence

## 1. 단위 의존 매트릭스
(행이 열에 의존, ● 직접 의존)

| ↓의존 \ →대상 | U1 Catalog | U2 Context | U3 Ordering | U4 TableSession | U5 Operator | shared/common |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| **U1 Catalog** | — | | | | | ● |
| **U2 Context** | | — | | ◐(소프트) | | ● |
| **U3 Ordering** | ●(메뉴/가격) | ●(컨텍스트) | — | ●(세션 보장) | | ●(채번) |
| **U4 TableSession** | | | ●(세션 주문 조회) | — | | ●(토큰) |
| **U5 Operator** | | ●(가이드) | ●(주문) | ●(완료/이동/병합) | — | ●(SSE) |

- ◐ U2→U4: 온보딩은 첫 주문 이전이므로 컨텍스트는 소프트 참조(임시 키)로 생성 후 주문 시점에 세션과 결합.

## 2. 구현 순서 (Q4=A, 의존 기반)
```
① U1 Catalog → ② U2 Context → ③ U3 Ordering → ④ U4 TableSession → ⑤ U5 Operator
```

## 3. 조정 노트 (Coordination Points) — 순환/순서 해소
- **U3 Ordering ↔ U4 TableSession 상호 참조**:
  - U3는 주문 생성 시 `TableSession.ensureActiveSession`이 필요(세션 자동 시작).
  - U4는 세션 완료/이동/병합 시 U3의 주문 조회가 필요.
  - **해소**: U4를 두 하위 묶음으로 본다.
    - **U4a (세션·테이블 기반)**: Table/QR/Session create·ensure·complete → **U3보다 먼저 또는 최소 인터페이스로 선행 구현**.
    - **U4b (이동/병합/이력)**: 주문 데이터에 의존 → **U3 이후 구현**.
  - 헤드라인 순서(①~⑤)는 유지하되, 구현 시 U4a 인터페이스를 U3 착수 전에 확정(스텁 가능).
- **U2 컨텍스트–세션 결합**: 주문 생성(U3) 트랜잭션에서 컨텍스트를 세션에 바인딩.
- **U5는 전 단위 소비자**: 모든 선행 단위(U1~U4) 완료 후 통합.

## 4. 통합 검증 체크포인트
- U1+U2 완료 후: 온보딩→현지화 메뉴 표시 동작 확인.
- U3+U4a 완료 후: 주문 생성→세션 자동 생성→현재 세션 내역(공유) 확인.
- U4b 완료 후: 완료/정산·이동·병합·이력 확인.
- U5 완료 후: SSE 실시간(상태/호출), 응대 가이드, 체크리스트=세션 완료 통합 확인.
