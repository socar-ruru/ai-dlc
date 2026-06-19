# U1 Catalog & Menu — Tech Stack Decisions

## 공통(상속)
| 영역 | 결정 |
|---|---|
| 백엔드 | NestJS + TypeScript |
| ORM/DB | TypeORM + MySQL |
| 프론트엔드 | React + TypeScript (frontend-customer, frontend-operator) |
| 구조 | yarn/npm workspaces 모노레포, 단일 앱 배포 |
| 공유 타입 | `packages/shared` |

## U1 결정
| 항목 | 결정 | 근거 |
|---|---|---|
| 메뉴 조회 캐싱 | **없음**(DB 직접) | Q1=A, PoC |
| 페이지네이션 | **없음**(카테고리별 일괄) | Q3=A |
| 테스트 런너 | **Jest + ts-jest** | Q2=A, NestJS/React 친화 |
| PBT 프레임워크 | **fast-check** (PBT-09) | Jest 통합, 커스텀 생성기·shrinking·seed 지원 |
| 검증 | class-validator/class-transformer (NestJS DTO) | 필수/가격/언어/알러지 코드 검증 |
| 직렬화 | Nest 기본 + DTO 매핑 | MenuView round-trip 테스트 대상 |

## 의존성(예상, Code Generation에서 확정)
- backend: `@nestjs/*`, `typeorm`, `mysql2`, `class-validator`, `class-transformer`
- test: `jest`, `ts-jest`, `@nestjs/testing`, `fast-check`
- frontend: `react`, `react-dom`, (라우팅/상태는 U2/공통에서), test: `jest`+`@testing-library/react`+`fast-check`

## PBT-09 명시
- 선정 프레임워크: **fast-check** (TS). package.json devDependencies에 포함.
- 요건 충족: 커스텀 생성기(도메인), 자동 shrinking, seed 기반 재현, Jest 러너 통합.
