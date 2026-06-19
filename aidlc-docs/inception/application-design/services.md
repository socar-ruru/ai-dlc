# Services — 모두의 테이블오더

서비스 계층은 컴포넌트(모듈) 내부에서 오케스트레이션을 담당한다. 도메인 서비스 + 횡단 서비스로 구성.

## 도메인 서비스

### S1. CatalogService (CatalogModule)
- **책임**: 메뉴/카테고리/태그/번역/펫옵션/매장안내 CRUD, 선택 언어 기반 메뉴 현지화 직렬화.
- **오케스트레이션**: 메뉴 조회 시 Menu+Translation(lang)+Tag+DietFlag 결합 → MenuView.

### S2. CustomerContextService (CustomerContextModule)
- **책임**: 컨텍스트 저장/조회, 세션 연계.
- **협력**: TableSessionService(세션 참조), ResponseGuideService(가이드 생성 입력).

### S3. OrderService (OrderingModule)
- **책임**: 주문 생성 트랜잭션.
- **오케스트레이션**:
  1. TableSessionService.ensureActiveSession(tableId)
  2. NumberingService.next(storeId, date) → 주문번호
  3. calcTotal(items)
  4. Order/OrderItem/Option 영속화(TypeORM 트랜잭션)
  5. RealtimeService.publish(operator 매장 채널, OrderCreated)
- **조회**: 현재 세션 주문(공유 스코프).

### S4. TableSessionService (TableSessionModule)
- **책임**: 테이블/QR, 세션 라이프사이클, 이동/병합, 이력.
- **오케스트레이션**:
  - completeSession: 세션 주문 → OrderHistory 이동 + 테이블 현재목록/총액 리셋 + Realtime 알림.
  - moveTable: from 세션 주문 전체 → to 테이블 재배정(대상 활성 세션 충돌 규칙은 Functional Design).
  - mergeSettle: 다수 테이블 합계 산출 → 일괄 completeSession(금전 없음).
- **협력**: OrderService(주문 귀속), RealtimeService.

### S5. OperatorService (OperatorConsoleModule)
- **책임**: 대시보드 집계, 상태 변경, 직권 삭제, 체크리스트, 요청 로그.
- **오케스트레이션**:
  - changeOrderStatus → Order 상태 갱신 → RealtimeService.publish(고객 테이블 채널, StatusChanged).
  - checkChecklistStep(마지막) → TableSessionService.completeSession 연계.
  - deleteOrder → 삭제 + 총액 재계산 + Realtime 알림.

### S6. StaffCallService (OperatorConsoleModule)
- **책임**: 호출 생성/응답.
- **오케스트레이션**: createStaffCall → operator 채널 알림 / respondStaffCall → 고객 테이블 채널(CallReply).

### S7. ResponseGuideService (CustomerContextModule)
- **책임**: 고객 컨텍스트 → **비민감 응대 가이드** 매핑(예: lang=en→"영어 안내 필요", silent→"소리 없는 안내 선호", pet→"펫 물그릇 요청", dietary→"알러지 확인 필요").
- **불변식**: 장애명 등 민감정보 비포함, 동일 컨텍스트 → 동일 가이드(결정성). ⚙️PBT.

## 횡단(Cross-cutting) 서비스

### S8. RealtimeService (SseModule)
- **책임**: SSE 브로드캐스트. 채널: `operator:{storeId}`(주문/상태/호출), `customer:{tableId}`(상태/호출응답).
- **구현**: 인메모리 RealtimeBus(Subject) → SSE 응답 스트림. 재연결 시 최신 스냅샷 제공.

### S9. NumberingService (Common)
- **책임**: 주문번호 `[mmdd]-[seq]` 채번. 매장·일자별 카운터(OrderSequence), 동시성 안전(원자적 증가). ⚙️PBT(유일·단조).

### S10. TokenService (Common)
- **책임**: QR 토큰 생성/검증(매장ID+테이블번호+위변조 방지 서명). encode/decode round-trip. ⚙️PBT.

## 서비스 상호작용 요약
```
주문 생성:   Customer SPA → OrderService → [TableSessionService, NumberingService] → DB → RealtimeService → Operator SSE
상태 변경:   Operator SPA → OperatorService → DB → RealtimeService → Customer SSE
직원 호출:   Customer SPA → StaffCallService → Operator SSE  /  응답 → Customer SSE
세션 완료:   Operator SPA(체크리스트 마지막) → OperatorService → TableSessionService.completeSession → DB → Realtime
응대 가이드: CustomerContextService(save) → ResponseGuideService.map → Operator 대시보드
```
