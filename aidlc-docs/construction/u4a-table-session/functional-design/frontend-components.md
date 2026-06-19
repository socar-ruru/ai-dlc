# Functional Design — Frontend Components (U4a Table & Session)

## 고객 SPA

### QrEntry (packages/frontend-customer/src/entry/QrEntry.tsx)

**목적**: QR/NFC 스캔 후 URL에서 token 파싱 → 서버 검증 → 메뉴 화면 진입. US-C1.

**Props**:
- `onSuccess(params: QrEntryParams)`: 검증 성공 시 상위 컴포넌트에 storeId, tableNo, token 전달
- `onError(reason: string)`: 검증 실패 시 에러 메시지 전달

**상태**:
- `status: 'verifying' | 'invalid' | 'error'`
- `reason: string`

**data-testid**:
- `qr-entry-loading`: 검증 중 상태
- `qr-entry-error`: 오류 상태

**순수 함수 분리**:
- `parseQrParams(search: string)`: URL 쿼리에서 token 추출 (테스트 용이)
- `verifyToken(token)`: API 호출 (컴포넌트 외부 유틸)

---

## 운영자 콘솔 SPA

### TablesAdmin (packages/frontend-operator/src/tables-admin/TablesAdmin.tsx)

**목적**: 테이블 등록 + QR 생성 관리. US-M4.

**Props**: `storeId: string`

**상태**:
- `tables: TableRegisteredView[]`
- `tableNo: string` (입력 값)
- `message: string | null`
- `selectedQr: TableRegisteredView | null`

**data-testid**:
- `tables-admin`: 섹션 루트
- `table-register-form`: 등록 폼
- `table-no-input`: tableNo 입력
- `table-register-btn`: 등록 버튼
- `tables-admin-message`: 피드백 메시지
- `qr-viewer-section`: QRViewer 래퍼
- `tables-list`: 테이블 목록
- `tables-list-item`: 테이블 항목
- `tables-empty`: 테이블 없음 안내
- `table-qr-btn-{tableNo}`: 테이블별 QR 보기 버튼

---

### QRViewer (packages/frontend-operator/src/tables-admin/QRViewer.tsx)

**목적**: QR 토큰 및 진입 URL 표시. US-M4.

**Props**:
- `table: TableRegisteredView`
- `onClose(): void`

**data-testid**:
- `qr-viewer`: 다이얼로그 루트 (`role="dialog"`)
- `qr-placeholder`: QR 이미지 영역 (PoC: 텍스트 토큰 표시)
- `qr-token`: 토큰 값 표시
- `qr-entry-url`: 진입 URL 링크
- `qr-viewer-close`: 닫기 버튼

**PoC 참고**: 실제 QR 이미지 렌더링은 `qrcode` 라이브러리 연동 필요 (out of scope for U4a).
