# U1 Catalog & Menu — Logical Components

## 백엔드 논리 컴포넌트 (CatalogModule)
| 컴포넌트 | 책임 | 비고 |
|---|---|---|
| **CatalogController** | REST 엔드포인트(고객 `/menu`, 관리자 `/admin/menu|category|tags|pet-options|store-notices`) | DTO 검증 파이프 |
| **CatalogService** | 오케스트레이션(현지화 조회, CRUD, 정렬, 태그/펫/안내) | public 최소화 |
| **MenuRepository / CategoryRepository / ...** | TypeORM 엔티티 영속화·조회 | soft delete 필터 |
| **MenuLocalizer** | lang 기반 번역 결합 + ko fallback | 결정성(PBT) |
| **MenuViewMapper** | 엔티티 → MenuView DTO 직렬화 | round-trip(PBT) |
| **검증 DTO** (class-validator) | Create/Update/Translation/Tag DTO | BR-1~5 |
| **AllergyCode enum / DietFlag** | 고정 코드/플래그 | 시드 라벨·아이콘 |

## 인프라성 논리 컴포넌트
- **캐시/큐/서킷브레이커**: 없음(PoC).
- **DB 인덱스**: nfr-design-patterns 참조.

## 테스트 논리 컴포넌트
- **도메인 생성기(fast-check Arbitraries)**: `genMenu`, `genTranslation`, `genAllergyCodes` — 제약 준수(가격>0, lang enum, 코드 enum).
- **PBT 스위트**: localizer/mapper/정렬/필터 속성 + 예시 테스트.

## 통합 관계
```
Customer SPA → CatalogController.getMenu → CatalogService → [MenuRepository, MenuLocalizer, MenuViewMapper] → MenuView[]
Operator SPA → CatalogController.admin* → CatalogService → Repositories(검증 DTO 경유)
```
- 타 단위 연계: U3(Ordering)이 주문 검증 시 메뉴 가격/품절을 CatalogService 조회 인터페이스로 참조(읽기). U2 Provider가 FE 접근성/언어 주입.
