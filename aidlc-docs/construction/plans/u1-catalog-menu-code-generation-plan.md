# U1 Catalog & Menu — Code Generation Plan (단일 진실 원천)

> 본 계획이 U1 Code Generation의 단일 진실 원천입니다. Part 2는 이 단계 순서를 정확히 따릅니다.

## 단위 컨텍스트
- **단위**: U1 Catalog & Menu (첫 구현 단위 → 모노레포 골격·공통 인프라 부트스트랩 포함)
- **구현 스토리**: US-C3, US-A1, US-A4(데이터 측면), US-A5, US-M1, US-M2, US-M3
- **의존**: shared/common (없음, 기반 단위). 후속 단위(U3)가 U1 조회 인터페이스 소비.
- **소유 엔티티**: Category(+Translation), Menu(+Translation), MenuAllergy, MenuIngredient, PetOption, StoreNotice (+ AllergyCode/DietFlag)
- **기술**: NestJS+TypeORM+MySQL / React+TS(고객·운영자) / Jest+ts-jest+fast-check / yarn workspaces 모노레포

## 코드 위치 (greenfield, 모노레포)
- 백엔드: `packages/backend/src/modules/catalog/`, 공통 `packages/backend/src/common/`, `packages/backend/src/database/`
- 공유 타입: `packages/shared/src/`
- 고객 FE: `packages/frontend-customer/src/`
- 운영자 FE: `packages/frontend-operator/src/`
- 인프라: 루트 `docker-compose.yml`, `seed/`
- 문서(마크다운 요약): `aidlc-docs/construction/u1-catalog-menu/code/`

---

## 생성 단계 (순서대로)

### Step 1: 프로젝트 구조 셋업 (greenfield, 1회) [x]
- 루트 `package.json`(workspaces), `tsconfig.base.json`, `.gitignore`, `.env.example`
- `packages/shared` 초기화(빌드 설정)
- `packages/backend` NestJS 부트스트랩: `main.ts`, `app.module.ts`, `database/database.module.ts`(TypeORM, env 기반 MySQL), `jest` + `fast-check` 설정
- `packages/frontend-customer`, `packages/frontend-operator` React+TS(Vite) 스캐폴드
- 루트 `docker-compose.yml`(app + mysql:8), `Dockerfile`
- *후속 단위 공통 기반(이후 단위는 재사용)*

### Step 2: 공유 타입 생성 [x]  (US-C3, M1~M3)
- `packages/shared/src/catalog/` — enums(`Lang`, `AllergyCode`, `PetOptionType`, `StoreNoticeCategory`), `MenuView`, `CategoryView`, DTO 타입(MenuCreate/Update, Translation, Tag, PetOption, Notice)

### Step 3: Repository Layer 생성 [x]  (US-M1~M3)
- `catalog/entities/` TypeORM 엔티티: Category, CategoryTranslation, Menu(+DietFlag boolean·isVisible·isSoldOut·isDeleted), MenuTranslation, MenuAllergy, MenuIngredient, PetOption, StoreNotice
- 리포지토리(또는 TypeORM Repository 주입) + soft delete 필터, 인덱스 정의

### Step 4: Repository Layer 단위 테스트 [x]
- 엔티티 매핑/soft delete 필터/정렬 쿼리 테스트(인메모리 또는 테스트 DB)

### Step 5: Repository Layer 요약 [x] → `code/repository-summary.md`

### Step 6: Business Logic 생성 [x]  (US-C3, A1, A5, M1~M3)
- `catalog/catalog.service.ts`(현지화 조회, CRUD, reorder, 태그/펫/안내)
- `catalog/menu-localizer.ts`(lang+ko fallback, 결정성)
- `catalog/menu-view.mapper.ts`(엔티티→MenuView)
- 검증 규칙(BR-1~14) 반영

### Step 7: Business Logic 단위 테스트 [x]  (PBT Partial)
- **PBT**: localizer 결정성·정렬 단조성·노출 필터·reorder 집합 보존(invariant), MenuView round-trip(round-trip), 도메인 생성기(generator), seed 로깅
- **예시 테스트**: 필수/가격 검증, fallback, 품절 노출

### Step 8: Business Logic 요약 [x] → `code/business-logic-summary.md`

### Step 9: API Layer 생성 [x]  (US-C3, M1~M3)
- `catalog/catalog.controller.ts` — 고객 `GET /menu`, 관리자 `/admin/menu|menu/reorder|menu/:id/translation|menu/:id/tags|category|pet-options|store-notices`
- `catalog/dto/` class-validator DTO

### Step 10: API Layer 단위 테스트 [x]
- 컨트롤러/검증 파이프 테스트(422 케이스 포함)

### Step 11: API Layer 요약 [x] → `code/api-summary.md`

### Step 12: Frontend(고객) 생성 [x]  (US-C3, A1, A5)
- `frontend-customer/src/menu/` — MenuBrowse, CategoryNav, MenuCard, AllergyIcons, DietBadges + API 클라이언트
- `data-testid` 부여(`menu-card`, `category-nav-item` 등), 접근성 토큰 스타일

### Step 13: Frontend(운영자) 생성 [x]  (US-M1~M3)
- `frontend-operator/src/catalog-admin/` — MenuAdmin, MenuForm, TranslationForm(ko/en/ja/zh), TagManager, CategoryAdmin, PetOptionAdmin, StoreNoticeAdmin + API 클라이언트, `data-testid`

### Step 14: Frontend 단위 테스트 [x]
- 렌더/검증/상호작용 테스트(@testing-library), 알러지 아이콘 매핑 등

### Step 15: Frontend 요약 [x] → `code/frontend-summary.md`

### Step 16: DB 마이그레이션 / 시드 [x]  (US-C3, M1~M3)
- 스키마(엔티티 동기화 또는 마이그레이션) + `seed/catalog-seed.ts`: 샘플 매장/카테고리/메뉴/다국어/알러지/펫옵션/매장안내

### Step 17: 문서화 [x] → `code/api-docs.md` + 루트 README(U1 실행/엔드포인트)

### Step 18: 배포 아티팩트 [x]
- `docker-compose.yml` 백엔드+MySQL 연동 확정, 빌드 산출물 서빙 설정(후속 단위 재사용)

---

## 스토리 추적성
| 스토리 | 단계 |
|---|---|
| US-C3 메뉴판 | 2,3,6,9,12,16 |
| US-A1 외국인(언어/재료/알러지) | 2,6,12 |
| US-A4 펫(데이터/안내) | 3,6,9,13,16 |
| US-A5 식이 강조 | 6,12 |
| US-M1 메뉴+다국어 | 3,6,9,13,16 |
| US-M2 태그 | 3,6,9,13 |
| US-M3 펫옵션/안내 | 3,6,9,13,16 |

## 범위 비고
- 장바구니/주문 버튼 연결은 U3에서. U1은 메뉴 표시·관리까지.
- 인증 없음(PoC). 보안/복원력 패턴 N/A.
- 총 18단계. Step 1·18은 프로젝트 공통 기반(이후 단위 재사용).
