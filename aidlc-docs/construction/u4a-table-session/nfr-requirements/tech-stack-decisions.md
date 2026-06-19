# Tech Stack Decisions (U4a Table & Session)

## TS-T1: HMAC-SHA256 (Node.js 내장 crypto)

- **결정**: Node.js 내장 `crypto` 모듈의 `createHmac` + `timingSafeEqual` 사용.
- **대안**: jsonwebtoken(JWT), 외부 라이브러리.
- **이유**: 외부 의존성 추가 없음. PoC 범위에서 만료/refresh 없는 단순 서명이므로 내장 모듈이 적합.
  JWT를 사용하면 exp 클레임 관리 복잡도가 추가됨.

## TS-T2: base64url 직렬화

- **결정**: `Buffer.from(...).toString('base64url')` / `Buffer.from(token, 'base64url')`.
- **이유**: URL 쿼리 파라미터로 전달 시 `+`, `/`, `=` 문자 문제 없음. Node.js 내장.

## TS-T3: TypeORM DataSource.transaction (세션 완료 트랜잭션)

- **결정**: TypeORM의 `DataSource.transaction(callback)` 패턴.
- **이유**: U1(Catalog)에서 이미 사용 중인 TypeORM 컨벤션과 동일. NestJS 표준 패턴.

## TS-T4: fast-check (PBT 프레임워크)

- **결정**: `fast-check` — 프로젝트 표준(U1과 동일).
- **이유**: U1 arbitraries.ts에서 이미 사용 중, 팀 컨벤션 통일.
  `seed` 파라미터로 재현 가능성(PBT-08) 보장.
