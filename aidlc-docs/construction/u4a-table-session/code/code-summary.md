# Code Summary (U4a Table & Session)

## 작성된 파일 목록

### 공유 타입 (packages/shared/src/table/)

| 파일 | 역할 |
|---|---|
| `enums.ts` | `SessionStatus`, `QrVerifyResult` 타입 |
| `types.ts` | `QrTokenPayload`, `TableRegisteredView`, `ActiveSessionView`, `QrEntryParams` |
| `index.ts` | re-export |

### 백엔드 (packages/backend/src/modules/table-session/)

| 파일 | 역할 |
|---|---|
| `entities/table.entity.ts` | Table TypeORM 엔티티 |
| `entities/table-session.entity.ts` | TableSession TypeORM 엔티티 |
| `entities/order-history.entity.ts` | OrderHistory TypeORM 엔티티 |
| `token.service.ts` | QR 토큰 encode/decode/verify (HMAC-SHA256) |
| `table-session.service.ts` | 테이블 등록, 세션 라이프사이클 |
| `table-session.controller.ts` | REST 엔드포인트 |
| `table-session.module.ts` | NestJS 모듈 (exports: Service, TokenService) |
| `dto/table-session.dto.ts` | RegisterTableDto, VerifyQrTokenDto, CompleteSessionDto |
| `__tests__/arbitraries.ts` | fast-check 생성기 (PBT-07) |
| `__tests__/token.service.spec.ts` | TokenService 예시+PBT 테스트 (PBT-02/03/08) |
| `__tests__/table-session.service.spec.ts` | TableSessionService 예시 테스트 |

### 프론트엔드 고객 (packages/frontend-customer/src/entry/)

| 파일 | 역할 |
|---|---|
| `QrEntry.tsx` | QR 진입 처리 컴포넌트 (US-C1) |
| `QrEntry.test.tsx` | parseQrParams 순수 함수 테스트 |

### 프론트엔드 운영자 (packages/frontend-operator/src/tables-admin/)

| 파일 | 역할 |
|---|---|
| `TablesAdmin.tsx` | 테이블 등록 + 목록 (US-M4) |
| `QRViewer.tsx` | QR 토큰/URL 표시 (PoC) |
| `tables-admin.api.ts` | API 클라이언트 |

## 핵심 구현 결정 사항

1. **QR 토큰 만료 없음**: PoC에서 토큰에 만료 시각(exp)을 포함하지 않음. 재발급 API로 대체.
2. **QR 이미지 생성 외부 위임**: `qrDataUrl`은 URL 문자열만 반환. 실제 이미지 렌더링은 프론트 라이브러리(qrcode 등) 연동 필요.
3. **completeSession 스냅샷 수집**: U4a에서는 호출자(U5)가 스냅샷을 조립해 전달하는 구조. PoC에서는 빈 배열로 세션 상태만 변경.
4. **U4b 제외**: 테이블 이동/병합/과거이력 조회는 U4b 범위로 명시적 제외. OrderHistory 엔티티는 선언만 포함.

## 통합 포인트 (integrationManifest)

- `packages/shared/src/index.ts`에 `export * from './table'` 추가 필요.
- `packages/backend/src/app.module.ts`에 `TableSessionModule` 등록 필요.
- `packages/frontend-operator/src/main.tsx`에 `TablesAdmin` 마운트 필요 (storeId 파라미터).

## 가정 / 주의사항

- **U3 의존**: `TableSessionService`는 exports로 제공. U3(Ordering)에서 `ensureActiveSession(tableId)` 직접 호출.
- **U5 의존**: `completeSession(sessionId, snapshots)` — snapshots 조립은 U5(OperatorConsole) 책임.
- **DataSource 주입**: NestJS `@nestjs/typeorm`의 DataSource DI. app.module에 TypeORM 설정 필수.
- **QR_TOKEN_SECRET**: docker-compose.yml 또는 .env에 환경변수 추가 필요.
