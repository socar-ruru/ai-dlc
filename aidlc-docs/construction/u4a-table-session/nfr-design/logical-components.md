# NFR Design — Logical Components (U4a Table & Session)

## 컴포넌트 목록

### TokenService (packages/backend/src/modules/table-session/token.service.ts)

- **역할**: QR 토큰 생성/검증 (순수 암호화 서비스).
- **의존**: Node.js crypto (내장), `QR_TOKEN_SECRET` 환경변수.
- **공개 메서드**: `encode(storeId, tableNo)`, `decode(token)`, `verify(token)`.
- **PBT 대상**: encode↔decode round-trip(PBT-02), verify invariant(PBT-03).

### TableSessionService (packages/backend/src/modules/table-session/table-session.service.ts)

- **역할**: 테이블 등록, 세션 라이프사이클 오케스트레이션.
- **의존**: Table/TableSession/OrderHistory Repository, TokenService, DataSource.
- **공개 메서드**:
  - `registerTable`, `getTableWithQr`, `listTables` (테이블 관리)
  - `verifyQrToken` (QR 검증 위임)
  - `ensureActiveSession`, `getActiveSession`, `completeSession` (세션)
  - `toActiveSessionView` (뷰 변환, 순수)
- **내부 메서드**: `requireTable`, `buildRegisteredView`.

### TableSessionController (packages/backend/src/modules/table-session/table-session.controller.ts)

- **역할**: REST 엔드포인트. 입력 검증 후 서비스 위임.
- **엔드포인트**: POST /qr/verify, GET /sessions/active, POST /admin/tables, GET /admin/tables, GET /admin/tables/:id/qr, POST /sessions/:id/complete, POST /sessions/ensure.

### TableSessionModule (packages/backend/src/modules/table-session/table-session.module.ts)

- **exports**: TableSessionService, TokenService (U3/U5 소비).

### 프론트엔드 고객

- **QrEntry**: QR 진입 처리. parseQrParams(순수) + verifyToken(API).

### 프론트엔드 운영자

- **TablesAdmin**: 테이블 등록 + 목록 관리.
- **QRViewer**: QR 토큰/URL 표시 (PoC).
- **tables-admin.api.ts**: API 클라이언트 (createTable, fetchTables, fetchTableQr).

## 의존 관계

```
TableSessionController → TableSessionService → TokenService
                                             → Table/Session/History Repo
                                             → DataSource
QrEntry (고객 SPA) → POST /api/qr/verify → TableSessionController
TablesAdmin (운영자 SPA) → POST /api/admin/tables → TableSessionController
U3(Ordering) → TableSessionService.ensureActiveSession [exports]
U5(Operator) → TableSessionService.completeSession [exports]
```
