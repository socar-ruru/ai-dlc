# U1 Catalog & Menu — Business Logic Model

## 1. 고객 메뉴 조회 (US-C3, A1, A5)
**getMenu(storeId, lang)**
1. 활성 카테고리 조회(isActive=true) → displayOrder 정렬.
2. 각 카테고리의 메뉴 조회: isVisible=true AND isDeleted=false → displayOrder 정렬.
3. 메뉴별 현지화 결합:
   - name/description/howToEat = MenuTranslation[lang] || MenuTranslation['ko'] (fallback).
   - 카테고리명 = CategoryTranslation[lang] || ['ko'].
4. 부가정보 결합: AllergyCode[](아이콘), DietFlag(비건/할랄/무알콜/돼지), spiciness, recommendedServings, ingredients[lang||ko], isSoldOut.
5. MenuView[] 반환(카테고리 그룹).

## 2. 관리자 메뉴 CRUD (US-M1)
- **createMenu**: 검증(필수: categoryId, price>0, ko name) → Menu + 입력된 언어별 MenuTranslation 저장.
- **updateMenu**: 부분 수정. price/필수 재검증.
- **deleteMenu**: soft delete(isDeleted=true) — 고객 조회 제외, 과거 주문 참조 보존.
- **reorderMenus(categoryId, orderedIds[])**: displayOrder 일괄 갱신(연속·유일).
- **setVisibility(menuId, isVisible)** / **setSoldOut(menuId, isSoldOut)**.

## 3. 번역 입력 (US-M1, Q6)
- **upsertTranslation(menuId, lang, {name, description, howToEat})**: 언어별 upsert. ko는 필수 보장.
- 자동 번역 없음(관리자 수동).

## 4. 태그 관리 (US-M2)
- **setAllergies(menuId, codes[])**: 고정 코드 집합 검증 후 MenuAllergy 재설정.
- **setDietFlags(menuId, {isVegan,isHalal,isAlcoholFree,containsPork})**.
- **setIngredients(menuId, lang, text[])**, **setSpiciness/recommendedServings**.

## 5. 펫 옵션 / 매장 안내 (US-M3, A4)
- **upsertPetOption(storeId, type, isEnabled, label)**.
- **upsertStoreNotice(storeId, category, content, isActive)**.
- 고객 펫 모드(US-A4)에서 isEnabled 펫 옵션 + PET 안내(StoreNotice) 노출.

## 6. 카테고리 관리
- **createCategory/updateCategory/reorderCategories**, CategoryTranslation upsert.

## 데이터 흐름
```
관리자 콘솔 → CatalogService(CRUD/번역/태그/펫/안내) → DB
고객 SPA → CatalogService.getMenu(storeId, lang) → MenuView[]
```
- 외부 연동 없음. 이미지 외부 URL 저장만(리사이징 없음).
