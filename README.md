# 모두의 테이블오더 (Context Table Order)

접근성 중심 QR/NFC 테이블오더 + 간이 운영자 콘솔 PoC.

> 핵심 흐름: **손님이 상황을 선택한다 → 메뉴 경험이 바뀐다 → 직원 응대 가이드가 생긴다.**

## 구조 (모노레포 / yarn workspaces)
```
packages/
  shared/             공용 타입·enum (@cto/shared)
  backend/            NestJS + TypeORM + MySQL
  frontend-customer/  고객 React SPA
  frontend-operator/  운영자 콘솔 React SPA
seed/                 시드 스크립트
docker-compose.yml    app + MySQL
```

## 구현 현황 (단위)
- **U1 Catalog & Menu** ✅ (메뉴/카테고리/다국어/태그/펫옵션/매장안내 + 고객 조회)
- U2 Customer Context & Accessibility — 예정
- U3 Ordering — 예정
- U4 Table & Session Ops — 예정
- U5 Operator Console & Realtime — 예정

## 실행 (PoC)
```bash
# 1) 의존성 (AWS 인증 불필요, 퍼블릭 패키지)
yarn install

# 2) MySQL 기동
docker compose up -d mysql

# 3) 환경변수
cp .env.example .env

# 4) 시드 데이터
yarn seed

# 5) 백엔드
yarn dev:backend            # http://localhost:3000/api

# 6) 프론트엔드(개발)
yarn workspace @cto/frontend-customer dev   # http://localhost:5173
yarn workspace @cto/frontend-operator dev   # http://localhost:5174
```

## 테스트
```bash
yarn workspace @cto/backend test            # 단위 + PBT(fast-check)
yarn workspace @cto/frontend-customer test
yarn workspace @cto/frontend-operator test
```

## U1 API 요약
| 메서드 | 경로 | 설명 |
|---|---|---|
| GET | `/api/menu?storeId&lang` | 현지화 메뉴 조회 (고객) |
| POST | `/api/admin/menu?storeId` | 메뉴 등록 |
| PUT | `/api/admin/menu/:id` | 메뉴 수정 |
| DELETE | `/api/admin/menu/:id` | 메뉴 soft delete |
| PUT | `/api/admin/category/:categoryId/menu/reorder` | 노출 순서 |
| PUT | `/api/admin/menu/:id/tags` | 알러지/맵기/식이 태그 |
| PUT | `/api/admin/pet-options?storeId` | 펫 옵션 upsert |
| POST | `/api/admin/store-notices?storeId` | 매장 안내 등록 |

> 자세한 설계 문서: `aidlc-docs/`
