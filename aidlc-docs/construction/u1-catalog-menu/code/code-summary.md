# U1 Catalog & Menu — Code Generation Summary

## 생성 파일 (애플리케이션 코드, 워크스페이스 루트)

### 공통/인프라 (Step 1, 18 — 후속 단위 재사용)
- `package.json`(workspaces), `tsconfig.base.json`, `.gitignore`, `.env.example`
- `docker-compose.yml`(app+mysql), `Dockerfile`
- `packages/backend/{package.json,tsconfig.json,jest.config.js,nest-cli.json}`
- `packages/backend/src/main.ts`, `app.module.ts`, `database/database.module.ts`

### 공유 타입 (Step 2)
- `packages/shared/src/catalog/enums.ts` (Lang/AllergyCode/PetOptionType/StoreNoticeCategory)
- `packages/shared/src/catalog/types.ts` (MenuView/CategoryView/DTO 타입)

### Repository Layer (Step 3)
- `packages/backend/src/modules/catalog/entities/*` — Category, CategoryTranslation, Menu, MenuTranslation, MenuAllergy, MenuIngredient, PetOption, StoreNotice (인덱스/soft delete)

### Business Logic (Step 6)
- `catalog/menu-localizer.ts` (fallback 결정성)
- `catalog/menu-view.mapper.ts` (노출 필터·정렬·현지화)
- `catalog/catalog.service.ts` (CRUD/reorder/tags/pet/notice, BR-1~14)

### API Layer (Step 9)
- `catalog/dto/catalog.dto.ts` (class-validator)
- `catalog/catalog.controller.ts`, `catalog/catalog.module.ts`

### Frontend (Step 12, 13)
- 고객: `frontend-customer/src/menu/{MenuBrowse,MenuCard,allergy-icons}.tsx`, `api.ts`, `main.tsx`
- 운영자: `frontend-operator/src/catalog-admin/{MenuAdmin,MenuForm}.tsx`, `api.ts`, `main.tsx`
- `data-testid` 부여(자동화 친화)

### Tests (Step 4, 7, 10, 14) — Build & Test 단계에서 실행
- 백엔드 PBT/예시: `__tests__/{arbitraries,menu-localizer.spec,menu-view.mapper.spec,catalog.service.spec}.ts`
  - PBT-02(round-trip), PBT-03(정렬·필터·fallback invariant), PBT-07(생성기) + 예시(ko 필수/품절/reorder)
- 프론트: `MenuCard.test.tsx`(고객), `MenuForm.test.tsx`(운영자 검증)

### Seed / Docs (Step 16, 17)
- `seed/catalog-seed.ts` (샘플 매장/메뉴/다국어/알러지/펫/안내)
- `README.md`, `code/api-docs.md`

## 스토리 구현 매핑
| 스토리 | 상태 |
|---|---|
| US-C3 메뉴판 | ✅ (조회/현지화/노출/품절) |
| US-A1 외국인 | ✅ (다국어/알러지/재료) |
| US-A4 펫 데이터/안내 | ✅ (펫옵션/매장안내) |
| US-A5 식이 강조 | ✅ (식이 플래그/알러지) |
| US-M1 메뉴+다국어 | ✅ |
| US-M2 태그 | ✅ |
| US-M3 펫/안내 | ✅ |

## 비고
- 빌드/lint/테스트 실제 실행은 **Build and Test** 단계(전 단위 완료 후)에서 수행. 본 단계는 코드/테스트 생성까지.
- 장바구니/주문 연결은 U3에서.
