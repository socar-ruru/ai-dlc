# Unit of Work — 모두의 테이블오더

- **배포 모델**: 모놀리식 단일 앱(백엔드가 두 SPA 빌드 서빙). 단위 = 단일 배포 내 **논리 모듈/개발 단위**(독립 배포 서비스 아님).
- **구성 결정**: 5개 단위(Q1=A), 모노레포 workspaces(Q2=B), 수직 슬라이스(Q3=A), 의존 기반 순서(Q4=A).

## 코드 조직 전략 (Greenfield, 모노레포 workspaces)

```
<repo-root>/
├── package.json                 # workspaces 루트
├── packages/
│   ├── shared/                  # 공용 타입/DTO/상수 (FE·BE 공유)
│   ├── backend/                 # NestJS 단일 앱
│   │   └── src/modules/
│   │       ├── catalog/         # U1
│   │       ├── customer-context/# U2
│   │       ├── ordering/        # U3
│   │       ├── table-session/   # U4
│   │       ├── operator-console/# U5 (+ realtime/sse)
│   │       └── common/          # Numbering/Token/Realtime util 등
│   ├── frontend-customer/       # 고객 React SPA
│   └── frontend-operator/       # 운영자 콘솔 React SPA
├── docker-compose.yml           # app + MySQL (PoC)
└── seed/                        # 시드 데이터 스크립트
```
- 배포: 백엔드가 `frontend-customer`/`frontend-operator` 빌드 산출물을 정적 서빙(단일 앱).
- 각 단위는 **수직 슬라이스** — 해당 백엔드 모듈 + 관련 프론트 화면을 함께 포함.

## 단위 정의

### U1. Catalog & Menu
- **책임**: 메뉴/카테고리/다국어 텍스트/태그(재료·알러지·맵기·추천인원·식이플래그·먹는법)/펫옵션·매장안내 관리 + 고객 메뉴 조회(현지화).
- **백엔드**: CatalogModule (Menu, Category, MenuTranslation, Tag, MenuTag, PetOption, StoreNotice).
- **프론트**: 고객 MenuBrowse(MenuCard/CategoryNav/Allergy·DietBadge) / 운영자 MenuAdmin·TagManager·PetOptionAdmin·StoreNoticeAdmin.
- **스토리**: US-C3, US-A1, US-A5(표시 측면), US-M1, US-M2, US-M3.

### U2. Customer Context & Accessibility
- **책임**: 상황 선택 온보딩, 고객 컨텍스트 저장, 컨텍스트→응대 가이드 생성, 접근성/언어 전역 적용.
- **백엔드**: CustomerContextModule (CustomerContext, ResponseGuideMapper).
- **프론트**: 고객 OnboardingScreen + Language/Accessibility Provider / 운영자 ResponseGuidePanel.
- **스토리**: US-C2, US-A1~A5(모드 적용), US-S3.
- **주의**: 컨텍스트는 테이블 세션과 연계되나 온보딩은 첫 주문 이전이므로 **소프트 참조**로 시작해 주문 시점(U3/U4)에 세션과 결합(§dependency 조정 노트 참조).

### U3. Ordering
- **책임**: 장바구니(클라이언트)·옵션, 주문 생성·채번([mmdd]-[seq], 매장·일자별), 현재 세션 주문 조회(공유).
- **백엔드**: OrderingModule (Order, OrderItem, OrderItemOption, OrderSequence) + NumberingService.
- **프론트**: 고객 CartDrawer/OptionSelector/OrderConfirm/SessionOrderHistory.
- **스토리**: US-C4, US-C5, US-C7.

### U4. Table & Session Ops
- **책임**: 테이블 등록·QR(토큰), 세션 라이프사이클(자동 시작/완료·정산), 테이블 이동, 병합 정산, 과거 이력.
- **백엔드**: TableSessionModule (Table, TableSession, OrderHistory) + TokenService.
- **프론트**: 고객 QR 진입(US-C1) / 운영자 TablesAdmin(QRViewer)·TableMoveDialog·MergeSettleDialog·HistoryView.
- **스토리**: US-C1, US-M4, US-S8, US-S9, US-S10, US-S11.

### U5. Operator Console & Realtime
- **책임**: SSE 2종, 주문 상태 수동 변경, 직원 호출/응답, 응대 가이드 표시, 서비스 체크리스트, 직권 삭제, 요청 로그, 대시보드 집계.
- **백엔드**: OperatorConsoleModule + SseModule (StaffCall, ServiceChecklist, RequestLog, Order 상태 필드) + RealtimeBus.
- **프론트**: 고객 OrderStatusView/StaffCallButton/CallStatusBanner / 운영자 TableDashboard·OrderStatusControl·StaffCallInbox·ServiceChecklist·OrderDeleteAction·RequestLogView.
- **스토리**: US-C6, US-C8, US-A3(상태/호출), US-S1, US-S2, US-S4, US-S5, US-S6, US-S7, US-M5.
