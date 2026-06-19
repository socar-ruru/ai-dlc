# Components — 모두의 테이블오더

확정 아키텍처 결정: 모듈=단위 1:1(Q1=A), 컨텍스트 서버 저장+서버 응대가이드 생성(Q2=A), 분리 SPA 2개(Q3=A), SSE 2종(Q4=A), TypeORM(Q5=A).

## 1. 백엔드 컴포넌트 (NestJS 모듈)

### C-BE1. CatalogModule
- **목적**: 메뉴/카테고리/다국어/태그/펫 옵션·매장 안내 관리 및 고객 메뉴 조회.
- **책임**: 메뉴 CRUD, 노출 순서, 다국어 텍스트(KO/EN/JP/ZH) 수동 입력, 태그(재료·알러지·맵기·추천인원·식이플래그·먹는법), 펫 옵션/매장 안내, 선택 언어 기반 메뉴 직렬화.
- **인터페이스**: REST `/menu`(고객, 언어 파라미터), `/admin/menu`, `/admin/tags`, `/admin/pet-options`.
- **엔티티**: Menu, Category, MenuTranslation, Tag, MenuTag, PetOption, StoreNotice.

### C-BE2. CustomerContextModule
- **목적**: 상황 선택 온보딩 컨텍스트 저장 및 응대 가이드 생성의 입력 제공.
- **책임**: 고객 컨텍스트(언어/접근성[큰글씨·고대비·소리없음]/상황[펫·식이·직원도움최소화]) 저장(세션 연계), 컨텍스트 조회.
- **인터페이스**: REST `/context`(생성/갱신), `/context/:sessionId`.
- **엔티티**: CustomerContext (TableSession과 연계).

### C-BE3. OrderingModule
- **목적**: 주문 생성·채번·조회(장바구니는 클라이언트).
- **책임**: 주문 생성(검증·세션 귀속·채번·옵션/항목 영속화), 주문번호 `[mmdd]-[seq]`(매장·일자별), 현재 세션 주문 조회(공유 스코프).
- **인터페이스**: REST `/orders`(생성), `/orders?tableId&session`(현재 세션 조회).
- **엔티티**: Order, OrderItem, OrderItemOption, OrderSequence(채번 카운터).

### C-BE4. TableSessionModule
- **목적**: 테이블/QR/세션 라이프사이클 및 이동·병합·이력.
- **책임**: 테이블 등록·QR(토큰) 생성/검증, 세션 자동 시작(첫 주문)·완료/정산, 테이블 단위 이동, 병합 정산, 과거 이력 조회.
- **인터페이스**: REST `/admin/tables`, `/qr/verify`, `/sessions/:id/complete`, `/tables/move`, `/tables/merge-settle`, `/history`.
- **엔티티**: Table, TableSession, OrderHistory.

### C-BE5. OperatorConsoleModule (Realtime)
- **목적**: 운영자 콘솔 실시간/운영 기능.
- **책임**: SSE 스트림(운영자/고객), 주문 상태 수동 변경, 직원 호출 수신/응답, 응대 가이드 표시 집계, 서비스 체크리스트, 주문 삭제(직권), 요청 로그.
- **인터페이스**: REST `/operator/...`, SSE `/sse/operator`(매장), SSE `/sse/customer`(테이블).
- **엔티티**: StaffCall, ServiceChecklist, RequestLog, OrderStatus(주문 상태는 Order에 필드로 보유).

### C-BE-공통. Shared/Infra
- **DatabaseModule**: TypeORM 설정/커넥션.
- **Realtime/SseModule**: 인메모리 이벤트 버스 + SSE 브로드캐스트(운영자 매장 채널, 고객 테이블 채널).
- **CommonModule**: DTO/Validation, TokenUtil(QR), NumberingUtil(채번), ResponseGuideMapper.

## 2. 프론트엔드 컴포넌트

### 고객 SPA (Customer)
- **OnboardingScreen** — 언어/접근성/상황 선택 (US-C2).
- **AccessibilityProvider / LanguageProvider** — 큰글씨·고대비·소리없음·언어 컨텍스트 전역 적용.
- **MenuBrowse** (MenuCard, CategoryNav, Allergy/DietBadges) — 맞춤 메뉴판 (US-C3, A1/A5).
- **CartDrawer / OptionSelector** — 장바구니·옵션, 하단 고정 액션 (US-C4).
- **OrderConfirm** — 주문 확정·주문번호·리다이렉트 (US-C5).
- **OrderStatusView** — 접수/조리중/서빙예정/완료 시각 표시 (US-C6, A3).
- **SessionOrderHistory** — 현재 세션 내역(공유) (US-C7).
- **StaffCallButton / CallStatusBanner** — 직원 호출·응답 시각 표시 (US-C8, A3).

### 운영자 콘솔 SPA (Operator: 직원+관리자 영역)
- **TableDashboard** (SSE 구독) — 테이블 카드/상태/총액/언어 배지 (US-S1).
- **TableCard / OrderDetailModal** — 미리보기·상세 (US-S1, S... 상세).
- **OrderStatusControl** — 상태 수동 변경 (US-S2).
- **ResponseGuidePanel** — 응대 가이드(민감정보 비노출) (US-S3).
- **ServiceChecklist** — 첫응대→요청제공→서빙→결제안내/완료(=세션완료) (US-S4, S8).
- **StaffCallInbox** — 호출 수신/응답 (US-S5).
- **OrderDeleteAction** — 직권 삭제 (US-S6).
- **RequestLogView / PetRequestPanel** — 요청 처리·로그 (US-S7, M5).
- **TableMoveDialog / MergeSettleDialog** — 이동/병합 정산 (US-S9, S10).
- **HistoryView** — 과거 내역 (US-S11).
- **MenuAdmin (MenuForm, TranslationForm, TagManager)** — 메뉴·다국어·태그 (US-M1, M2).
- **PetOptionAdmin / StoreNoticeAdmin** — 펫 옵션·매장 안내 (US-M3).
- **TablesAdmin (QRViewer)** — 테이블 등록·QR (US-M4).

## 3. 스토리 커버리지 매핑(요약)
- 고객 SPA → US-C1~C8, US-A1~A5
- 운영자 콘솔 SPA → US-S1~S11, US-M1~M5
- 백엔드 모듈 → 위 인터페이스로 전 스토리 지원
