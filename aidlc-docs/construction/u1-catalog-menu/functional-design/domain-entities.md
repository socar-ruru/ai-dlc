# U1 Catalog & Menu — Domain Entities

기술 비종속 도메인 모델. (실제 TypeORM 매핑/컬럼 타입은 Code Generation에서 확정)

## 엔티티

### Category
| 필드 | 타입 | 설명 |
|---|---|---|
| id | ID | PK |
| storeId | ID | 매장 |
| code | string | 내부 식별(예: main/side/drink) |
| displayOrder | int | 노출 순서 |
| isActive | bool | 노출 여부 |
- 다국어 명칭은 CategoryTranslation 또는 Category.name + 번역. (단일 레벨, Q4=A)

### CategoryTranslation
| 필드 | 타입 | 설명 |
|---|---|---|
| categoryId | FK | Category |
| lang | enum(ko/en/ja/zh) | 언어 |
| name | string | 카테고리명 |

### Menu
| 필드 | 타입 | 설명 |
|---|---|---|
| id | ID | PK |
| storeId | ID | 매장 |
| categoryId | FK | Category |
| price | int(원) | 가격(0 초과) |
| imageUrl | string? | 외부 URL |
| spiciness | int(0~N) | 맵기 단계 |
| recommendedServings | int? | 추천 인원 |
| displayOrder | int | 카테고리 내 노출 순서 |
| isVisible | bool | 노출 on/off (Q5=A) |
| isSoldOut | bool | 품절(노출하되 주문 불가) (Q5=A) |
| isDeleted | bool | soft delete (Q2=A) |
| createdAt/updatedAt | datetime | |

### MenuTranslation
| 필드 | 타입 | 설명 |
|---|---|---|
| menuId | FK | Menu |
| lang | enum(ko/en/ja/zh) | 언어 |
| name | string | 메뉴명 |
| description | string? | 설명 |
| howToEat | string? | 먹는 방법(다국어 자유 텍스트, Q6=A) |
- ko(기본)는 필수, 나머지 언어는 선택. fallback=ko (Q1=A).

### AllergyCode (고정 코드 집합, Q3=A)
- enum 예: EGG, MILK, PEANUT, SOY, WHEAT, SHELLFISH, FISH, NUT ... (아이콘 매핑)
- 시드로 코드/아이콘/다국어 라벨 제공.

### MenuAllergy (M:N)
| menuId | FK |
| allergyCode | enum |

### DietFlag (boolean 집합, Q3=A) — Menu에 내장 또는 별도
| 필드 | 타입 | 설명 |
|---|---|---|
| isVegan | bool | 비건 |
| isHalal | bool | 할랄 |
| isAlcoholFree | bool | 무알콜 |
| containsPork | bool | 돼지고기 포함 |
- 단순성을 위해 Menu 엔티티 내 boolean 컬럼으로 보유(Code Generation에서 확정).

### Ingredient / MenuIngredient (주요 재료)
- MenuIngredient: { menuId, lang, text } 또는 재료 마스터 + 다국어. PoC는 메뉴별 다국어 자유 텍스트 리스트로 단순화.

### PetOption
| 필드 | 타입 | 설명 |
|---|---|---|
| id | ID | PK |
| storeId | ID | 매장 |
| type | enum(WATER_BOWL/POOP_BAG/PET_MENU/PET_SEAT) | 펫 서비스 종류 |
| isEnabled | bool | 제공 여부 |
| label(다국어) | string | 표시명 |

### StoreNotice (매장 안내, 펫 안내 포함)
| 필드 | 타입 | 설명 |
|---|---|---|
| id | ID | PK |
| storeId | ID | 매장 |
| category | enum(PET/GENERAL) | 안내 분류 |
| content(다국어) | string | 안내 문구 |
| isActive | bool | 노출 |

## 관계 (텍스트 ERD)
```
Store 1 - N Category 1 - N Menu
Category 1 - N CategoryTranslation
Menu 1 - N MenuTranslation
Menu N - N AllergyCode (via MenuAllergy)
Menu 1 - N MenuIngredient
Menu : DietFlag (1:1 내장)
Store 1 - N PetOption
Store 1 - N StoreNotice
```

## 조회 뷰 (MenuView, 고객)
- Menu + MenuTranslation(lang, fallback ko) + AllergyCode[] + DietFlag + Ingredient[] + howToEat + isSoldOut.
- isVisible=true & isDeleted=false 만 노출. 카테고리/메뉴 displayOrder 정렬.
