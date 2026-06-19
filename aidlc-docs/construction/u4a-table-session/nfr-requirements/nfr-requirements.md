# NFR Requirements (U4a Table & Session)

## NFR-T1: 토큰 검증 타이밍 안전성

- **분류**: 보안 (PoC 최소 적용)
- **요구사항**: HMAC 서명 비교 시 timing attack을 방지하기 위해 timingSafeEqual 사용.
- **근거**: QR 토큰이 위변조 방지의 유일한 접근 제어 수단이므로 서명 비교 취약점을 차단.

## NFR-T2: 환경변수 기반 시크릿 관리

- **분류**: 보안 (PoC 최소 적용)
- **요구사항**: `QR_TOKEN_SECRET` 환경변수 미설정 시 경고 로그 + dev fallback 허용 (PoC).
- **프로덕션 주의**: 시크릿을 코드에 하드코딩하지 않음.

## NFR-T3: 세션 단일성 보장

- **분류**: 데이터 정합성
- **요구사항**: 테이블당 활성 세션 최대 1개. DB 레벨 인덱스(tableId, status)로 중복 방지.
- **현재 구현**: 서비스 레벨 check-then-create (PoC). 프로덕션에서는 DB unique constraint 추가 권고.

## NFR-T4: 세션 완료 트랜잭션 원자성

- **분류**: 데이터 정합성
- **요구사항**: 세션 상태 변경 + OrderHistory 삽입은 단일 트랜잭션.
- **구현**: TypeORM DataSource.transaction().

## NFR-T5: PBT 적용 범위

- **분류**: 테스트 품질
- **요구사항**: fast-check를 사용한 속성 기반 테스트.
  - PBT-02: encode→decode round-trip (100회 이상)
  - PBT-03: verify invariant (서명 변조 감지)
  - PBT-07: 도메인 생성기 (storeId/tableNo arbitrary)
  - PBT-08: 고정 시드(seed=42) 재현 가능성
