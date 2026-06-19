# Functional Design — Business Logic Model (U4a Table & Session)

## 핵심 흐름

### 1. 테이블 등록 + QR 생성 (US-M4)

```
관리자 → POST /admin/tables?storeId=xxx { tableNo }
  → 중복 체크 (BR-T1)
  → Table 저장
  → TokenService.encode(storeId, tableNo)
  → TableRegisteredView 반환 { id, storeId, tableNo, qrToken, qrDataUrl }
```

### 2. QR 스캔 → 진입 검증 (US-C1)

```
고객 QR 스캔 → 브라우저가 /customer?token=<TOKEN> 오픈
  → QrEntry 컴포넌트: parseQrParams → POST /api/qr/verify { token }
  → TokenService.verify(token)
    → decode → 서명 검증 (BR-T5)
    → 성공: { valid: true, storeId, tableNo } → 메뉴 화면 전환
    → 실패: { valid: false, reason } → 접근 거부 안내
```

### 3. 첫 주문 시 세션 자동 생성 (BR-T3)

```
U3 OrderService.createOrder → TableSessionService.ensureActiveSession(tableId)
  → getActiveSession(tableId)
  → 없으면: TableSession { status='active', startedAt=now } 생성 + 저장
  → 있으면: 기존 세션 반환 (BR-T2)
```

### 4. 세션 완료 처리 (US-S4/S8)

```
U5 OperatorService (체크리스트 마지막 단계)
  → POST /sessions/:id/complete
  → TableSessionService.completeSession(sessionId, orderSnapshots)
    → 세션 검증 (활성 여부 확인, BR-T4)
    → 트랜잭션:
        UPDATE table_session SET status='completed', completedAt=now
        INSERT INTO order_history (스냅샷 이동, BR-T8)
```

## TokenService 내부 로직

```
encode(storeId, tableNo):
  sig = HMAC-SHA256("storeId:tableNo", QR_TOKEN_SECRET)
  payload = { storeId, tableNo, sig }
  return base64url(JSON.stringify(payload))

decode(token):
  try: parse = JSON.parse(base64url.decode(token))
  if not QrTokenPayload shape: return null
  return parse

verify(token):
  payload = decode(token)
  if null: return { valid: false, reason: 'token_parse_failed' }
  expected = HMAC-SHA256("payload.storeId:payload.tableNo", secret)
  if not timingSafeEqual(payload.sig, expected): return { valid: false, reason: 'signature_mismatch' }
  return { valid: true, storeId: payload.storeId, tableNo: payload.tableNo }
```

## 세션 상태 전이

```
[없음] → (첫 주문 ensureActiveSession) → [active]
[active] → (completeSession) → [completed]
[completed] → (새 손님 첫 주문 ensureActiveSession) → [새 active 세션 생성]
```
