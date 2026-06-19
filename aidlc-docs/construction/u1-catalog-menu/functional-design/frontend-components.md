# U1 Catalog & Menu — Frontend Components

## 고객 SPA (frontend-customer)

### MenuBrowse (컨테이너)
- **목적**: 현지화 메뉴 조회/탐색 (US-C3, A1, A5).
- **Props**: `{ storeId, lang, accessibility }` (Language/Accessibility Provider에서 주입).
- **State**: `categories: CategoryView[]`, `selectedCategoryId`, `loading`, `error`.
- **API**: `GET /menu?storeId&lang` → MenuView[].
- **자식**: CategoryNav, MenuList(MenuCard[]).

### CategoryNav
- Props: `{ categories, selectedCategoryId, onSelect }`. 빠른 카테고리 이동.

### MenuCard
- Props: `{ menu: MenuView }`.
- 표시: 사진, 메뉴명(현지화), 가격, 설명, 맵기, 추천 인원, 재료, **알러지 아이콘**, **식이 배지(비건/할랄/무알콜/돼지)**, "먹는 방법", 품절 시 "품절"+주문 비활성.
- 접근성: 큰 글씨/고대비 모드 시 확대·대비 강화(Provider 기반 클래스).

### AllergyIcons / DietBadges
- Props: `{ codes }` / `{ flags }`. 코드→아이콘 매핑 표시.

> 장바구니 담기 버튼은 U3(Ordering)에서 연결. U1은 표시까지.

## 운영자 콘솔 SPA (frontend-operator)

### MenuAdmin (컨테이너)
- 목적: 메뉴 CRUD/정렬/노출/품절 (US-M1).
- State: `menus`, `editing`, `validationErrors`.
- API: `GET/POST/PUT/DELETE /admin/menu`, `PUT /admin/menu/reorder`.

### MenuForm
- 필드: category, price, imageUrl, spiciness, recommendedServings, 노출/품절 토글.
- 검증(클라이언트): 필수(category/price), price>0 (BR-1/2). 서버 검증과 이중.

### TranslationForm
- 탭(ko/en/ja/zh) × {name, description, howToEat}. ko 필수 표시. (US-M1, Q6)

### TagManager
- 알러지 코드 멀티선택(고정 set), 식이 플래그 토글(비건/할랄/무알콜/돼지), 재료 입력(언어별), 맵기 선택. (US-M2)

### CategoryAdmin
- 카테고리 CRUD + 다국어명 + 노출 순서(reorder).

### PetOptionAdmin
- 펫 옵션(WATER_BOWL/POOP_BAG/PET_MENU/PET_SEAT) enable + 라벨. (US-M3)

### StoreNoticeAdmin
- 매장 안내(PET/GENERAL) 다국어 문구 + 노출. (US-M3)

## 상태 관리 / 공통
- 전역: LanguageProvider(lang), AccessibilityProvider(largeText/highContrast). (U2에서 제공, U1은 소비)
- 데이터 패칭: REST 클라이언트(공용 fetch 래퍼, `packages/shared` 타입 사용).
- 폼 검증: 필수/가격 즉시 검증 + 서버 422 처리.

## API 연동 매핑
| 컴포넌트 | 엔드포인트 |
|---|---|
| MenuBrowse | GET /menu |
| MenuAdmin/MenuForm | GET/POST/PUT/DELETE /admin/menu, PUT /admin/menu/reorder |
| TranslationForm | PUT /admin/menu/:id/translation |
| TagManager | PUT /admin/menu/:id/tags |
| CategoryAdmin | /admin/category(+reorder) |
| PetOptionAdmin | /admin/pet-options |
| StoreNoticeAdmin | /admin/store-notices |
