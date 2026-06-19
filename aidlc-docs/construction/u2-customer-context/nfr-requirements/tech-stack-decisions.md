# U2 기술 스택 결정 — Customer Context & Accessibility

## 백엔드

| 결정 | 선택 | 이유 |
|---|---|---|
| ORM | TypeORM (U1 동일) | 기존 패턴 재사용, 엔티티 자동 동기화 |
| JSON 컬럼 | MySQL JSON | 접근성/상황 옵션 배열 영속화, 항목 추가 시 마이그레이션 없음 |
| 응대 가이드 저장 방식 | 비영속(매 요청 생성) | 결정론적 순수 함수로 충분; 저장 시 동기화 비용 없음 |
| 소프트 참조 | varchar nullable (FK 없음) | U3/U4 사이클 의존 방지, PoC 단순성 |
| class-validator | 기존 패턴 동일 | DTO 유효성 검사 일관성 |

## 프론트엔드

| 결정 | 선택 | 이유 |
|---|---|---|
| 상태 관리 | React Context API | 언어/접근성 전역 상태, Redux 불필요 수준(PoC) |
| 접근성 모드 적용 | body CSS 클래스 + data-attribute | 컴포넌트별 if-else 없이 CSS로 전역 제어 |
| 폼 | Controlled component | 즉각 반영(US-C2 "즉시 반영"), 단순 상태 |
| 테스트 | @testing-library/react + jest | U1 동일 패턴 |

## 공유 타입

| 결정 | 선택 | 이유 |
|---|---|---|
| 패키지 위치 | `packages/shared/src/context/` | FE/BE 공유, catalog 와 분리 |
| 타입 노출 | `packages/shared/src/index.ts` 통해 re-export | 기존 단일 진입점 패턴 유지 |
