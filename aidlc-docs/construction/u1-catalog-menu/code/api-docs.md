# U1 Catalog & Menu — API 문서

베이스 경로: `/api`

## 고객
### GET /menu
- Query: `storeId`(string, 필수), `lang`(ko|en|ja|zh, 기본 ko)
- 200: `CategoryView[]` (현지화·노출 필터·정렬 적용; 품절은 `isSoldOut=true`로 포함)

## 관리자 (인증 없음, PoC)
### POST /admin/menu?storeId
- Body: `CreateMenuDto` { categoryId, price(>0), imageUrl?, spiciness?, recommendedServings?, diet?, translations[] (ko 필수) }
- 422: 검증 실패(필수/가격/언어), ko 누락 시 400

### PUT /admin/menu/:id
- Body: `UpdateMenuDto` (부분 수정, isVisible/isSoldOut 포함)

### DELETE /admin/menu/:id
- soft delete (isDeleted=true)

### PUT /admin/category/:categoryId/menu/reorder
- Body: `{ orderedIds: string[] }` — 카테고리 외 id 포함 시 400

### PUT /admin/menu/:id/tags
- Body: `SetTagsDto` { allergies?(고정코드), spiciness?, diet? }

### PUT /admin/pet-options?storeId
- Body: `PetOptionDto` { type, isEnabled, label }

### POST /admin/store-notices?storeId
- Body: `StoreNoticeDto` { category(PET|GENERAL), content, isActive }

## 검증/규칙 참조
- business-rules.md (BR-1~14), nfr-design-patterns.md
