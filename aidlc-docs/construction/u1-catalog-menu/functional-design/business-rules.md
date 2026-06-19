# U1 Catalog & Menu — Business Rules

## 검증 규칙
- **BR-1 필수 필드**: 메뉴 생성 시 categoryId, price, ko(name) 필수. 누락 시 검증 오류(저장 안 됨).
- **BR-2 가격**: price는 0 초과 정수(원). 0 이하/비정수 거부. (상한 없음; 필요 시 Code Generation에서 sane upper bound)
- **BR-3 언어 코드**: lang ∈ {ko,en,ja,zh} 만 허용.
- **BR-4 알러지 코드**: AllergyCode 고정 enum 외 값 거부.
- **BR-5 맵기/추천인원**: spiciness ≥ 0 정수, recommendedServings ≥ 1 정수(선택).

## 표시/조회 규칙
- **BR-6 노출 조건**: 고객 메뉴에는 isVisible=true AND isDeleted=false 만 노출.
- **BR-7 품절**: isSoldOut=true 메뉴는 노출하되 "품절" 표시 + 주문 불가(주문 검증은 U3에서 재확인).
- **BR-8 Fallback**: 선택 언어 번역 없으면 ko로 대체(name/description/howToEat/카테고리명/재료). (Q1=A)
- **BR-9 정렬**: 카테고리/메뉴 모두 displayOrder 오름차순. 동률 시 생성순.

## 삭제/이력 규칙
- **BR-10 Soft delete**: 메뉴 삭제는 isDeleted=true. 물리 삭제하지 않음(과거 주문 참조 보존). (Q2=A)

## 접근성/도메인 규칙
- **BR-11 알러지/식이 표기**: 알러지 코드→아이콘 매핑 일관. 식이 플래그(비건/할랄/무알콜/돼지)는 boolean 그대로 노출. (Q3=A)
- **BR-12 펫 노출**: isEnabled 펫 옵션과 PET StoreNotice는 고객 펫 모드에서 노출(US-A4). 노출 자체는 모드 무관 데이터지만 강조는 모드 기반(FE).

## 무결성
- **BR-13 displayOrder 유일성**: 같은 카테고리(또는 매장) 범위 내 재정렬 시 유일·연속 유지.
- **BR-14 ko 번역 보존**: 번역 삭제로 ko가 사라지지 않도록 보장.

## ⚙️ PBT 속성 식별 (PBT-01, Partial 모드 대상: PBT-02/03/07)
| 속성 | 범주 | 대상 |
|---|---|---|
| getMenu 결과 정렬 단조성(displayOrder 비감소) | Invariant (PBT-03) | 조회 정렬 |
| 노출 필터 불변(isVisible/isDeleted 조합) | Invariant (PBT-03) | 조회 필터 |
| fallback 결정성(동일 입력→동일 언어 선택) | Invariant (PBT-03) | 현지화 |
| reorder 후 집합 보존(요소 동일, 순서만 변경) | Invariant (PBT-03) | 재정렬 |
| MenuView 직렬화 round-trip(DTO ↔ JSON) | Round-trip (PBT-02) | API 직렬화 |
| 도메인 생성기(유효 Menu/Translation/AllergyCode) | Generator (PBT-07) | 위 테스트 입력 |

> PBT-10: 핵심 시나리오(필수 검증, fallback, 품절 노출)는 예시 기반 테스트도 병행.
