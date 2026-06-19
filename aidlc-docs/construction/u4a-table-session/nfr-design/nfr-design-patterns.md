# NFR Design Patterns (U4a Table & Session)

## 패턴 1: Timing-Safe Comparison (NFR-T1)

```typescript
// token.service.ts
import { timingSafeEqual } from 'crypto';

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}
```

- HMAC 출력(hex 문자열)을 Buffer 변환 후 timingSafeEqual로 비교.
- 길이 불일치 시 early-return (길이 자체가 정보 누출이 아님: 동일 알고리즘은 항상 같은 길이).

## 패턴 2: DataSource.transaction 원자성 보장 (NFR-T4)

```typescript
await this.dataSource.transaction(async (em) => {
  await em.update(TableSession, { id: sessionId }, { status: 'completed', completedAt });
  await em.save(OrderHistory, historyEntities);
});
```

- U1과 동일한 TypeORM 트랜잭션 패턴 일관성 유지.
- em(EntityManager) 사용으로 연결 컨텍스트 공유.

## 패턴 3: PBT 생성기 계층 분리 (PBT-07)

```
arbitraries.ts
  noSpaceStringArb   — 원시 도메인 제약
  storeIdArb         — UUID 기반 매장 ID
  tableNoArb         — 영숫자+하이픈 테이블 번호
  qrPayloadArb       — (storeId, tableNo) 쌍 복합 생성기
```

- 생성기를 단계별로 조합해 재사용성 확보.
- U1 arbitraries.ts와 동일한 계층 분리 컨벤션.

## 패턴 4: 순수 함수 분리 (테스트 용이성)

- `TokenService.encode/decode/verify` — 순수 함수에 가까운 구조 (secret만 의존).
- `parseQrParams(search)` — 프론트엔드 URL 파싱 순수 함수 분리.
- 순수 함수는 NestJS 의존성 없이 직접 new 생성으로 테스트.
