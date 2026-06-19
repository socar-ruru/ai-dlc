# Functional Design — Business Rules (U4a Table & Session)

## BR-T1: 테이블 번호 고유성
- 동일 storeId 내에서 tableNo는 고유하다.
- 중복 등록 시 409 ConflictException.

## BR-T2: 활성 세션 단일성
- 테이블 당 status='active' 세션은 최대 1개.
- ensureActiveSession은 기존 활성 세션이 있으면 생성하지 않고 반환.

## BR-T3: 세션 자동 시작
- U3(Ordering)의 주문 생성 시 활성 세션이 없으면 자동 생성.
- 직원이 수동으로 세션을 시작하는 UI는 없음(암묵적 첫 주문 트리거).

## BR-T4: 세션 완료
- 상태를 'completed'로 변경 + completedAt 기록.
- 트랜잭션 내에서 OrderHistory 스냅샷 이동.
- 이미 완료된 세션 재완료 시도 → 400 BadRequestException.

## BR-T5: QR 토큰 서명
- 서명 알고리즘: HMAC-SHA256.
- 서명 대상: "storeId:tableNo" 문자열.
- 시크릿: 환경변수 QR_TOKEN_SECRET (미설정 시 경고 후 dev-secret fallback).
- 검증 시 timingSafeEqual 비교 (timing attack 방지).

## BR-T6: QR 토큰 직렬화
- 페이로드: { storeId, tableNo, sig }
- 직렬화: JSON.stringify → base64url 인코딩.
- 만료 없음 (PoC, 토큰 재발급 기능으로 대체).

## BR-T7: 테이블 번호 형식
- 공백 미포함, 1~50자.
- 예: '1', 'A-1', '테라스-2', 'WINDOW-01'.

## BR-T8: 이력 이동
- 세션 완료 트랜잭션 내에서 주문 스냅샷 → OrderHistory.
- 원본 Order 레코드 삭제/상태 변경은 U5 연동 책임.
- U4a에서는 OrderHistory 기록만 수행.
