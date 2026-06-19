# Component Methods — 모두의 테이블오더

> 메서드 시그니처와 입출력의 **고수준** 정의. 상세 비즈니스 규칙/엣지 케이스는 Functional Design(단위별)에서 확정.
> 표기는 TypeScript 의사 시그니처. DTO는 대표 필드만 표기.

## CatalogModule

```ts
// 고객
getMenu(storeId: string, lang: 'ko'|'en'|'ja'|'zh'): MenuView[]   // 카테고리/메뉴(현지화)+태그+식이플래그+먹는법
getCategories(storeId: string, lang): CategoryView[]
// 관리자
createMenu(storeId, dto: MenuCreateDto): Menu
updateMenu(menuId, dto: MenuUpdateDto): Menu
deleteMenu(menuId): void
reorderMenus(categoryId, orderedIds: string[]): void
upsertTranslation(menuId, lang, dto: TranslationDto): MenuTranslation
upsertTags(menuId, dto: TagDto): Tag[]                            // 재료/알러지/맵기/추천인원/식이/먹는법
upsertPetOption(storeId, dto: PetOptionDto): PetOption
upsertStoreNotice(storeId, dto: NoticeDto): StoreNotice
```

## CustomerContextModule

```ts
saveContext(sessionRef: SessionRef, dto: CustomerContextDto): CustomerContext
// dto: { lang, accessibility:{largeText,highContrast,silent}, situation:{pet,dietary,minimalStaffHelp} }
getContext(sessionId: string): CustomerContext
deriveResponseGuide(ctx: CustomerContext): ResponseGuide          // 비민감 응대 가이드 (서버 생성)
```

## OrderingModule

```ts
createOrder(dto: OrderCreateDto): OrderResult
// dto: { storeId, tableId, items:[{menuId, qty, options:[]}], contextRef }
// 처리: 세션 보장 → 채번 → 금액 계산 → 영속화 → SSE 브로드캐스트
getCurrentSessionOrders(tableId: string): OrderView[]             // 현재 세션 공유 스코프
calcTotal(items: OrderItemInput[]): Money                         // ⚙️PBT: invariant
```

## TableSessionModule

```ts
// 테이블/QR
registerTable(storeId, tableNo: string): { table: Table, qrToken: string }
buildQrToken(storeId, tableNo): string                            // ⚙️PBT: encode/decode round-trip
verifyQrToken(token: string): { storeId, tableNo } | Invalid
// 세션
ensureActiveSession(tableId): TableSession                        // 없으면 생성(첫 주문)
completeSession(sessionId): void                                  // 이력 이동 + 현재목록/총액 0 리셋
getActiveSession(tableId): TableSession | null
// 이동/병합
moveTable(fromTableId, toTableId): MoveResult                     // 테이블 단위 전체
mergeSettle(tableIds: string[]): MergeResult                      // 합계 표시 후 일괄 완료(금전 없음)
// 이력
getHistory(tableId, dateFilter?): OrderHistoryView[]
```

## OperatorConsoleModule (Realtime)

```ts
// SSE
streamOperator(storeId): SSE<OrderEvent|StatusEvent|CallEvent>    // 매장 단위
streamCustomer(tableId): SSE<StatusEvent|CallReplyEvent>          // 테이블 단위
// 상태
changeOrderStatus(orderId, status: 'received'|'cooking'|'serving'|'done'): void  // 직원 수동 → 브로드캐스트
// 직원 호출
createStaffCall(tableId): StaffCall                               // 고객 호출
respondStaffCall(callId, reply: 'acknowledged'|'onTheWay'): void  // → 고객 SSE
// 운영
deleteOrder(orderId): void                                       // 직권 삭제 → 총액 재계산
getServiceChecklist(tableId): ServiceChecklist
checkChecklistStep(tableId, step): ServiceChecklist               // 마지막 단계 = completeSession 연계
addRequestLog(tableId, dto: RequestDto): RequestLog
getRequestLogs(tableId): RequestLog[]
getDashboard(storeId): TableDashboardView[]                       // 테이블 카드+상태+총액+언어배지+가이드
```

## Common/Shared

```ts
TokenUtil.encode(payload): string / TokenUtil.decode(token): payload   // ⚙️PBT round-trip
NumberingUtil.next(storeId, date): string  // [mmdd]-[seq], 매장·일자별  ⚙️PBT invariant
ResponseGuideMapper.map(ctx): ResponseGuide // 컨텍스트→비민감 가이드   ⚙️PBT 결정성
RealtimeBus.publish(channel, event) / subscribe(channel)
```
