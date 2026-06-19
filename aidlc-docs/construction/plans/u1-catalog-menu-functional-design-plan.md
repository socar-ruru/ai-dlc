# U1 Catalog & Menu — Functional Design Plan

U1(메뉴/카테고리/다국어/태그/펫옵션·매장안내 + 고객 조회)의 상세 비즈니스 로직·도메인 모델 설계 계획입니다.
관련 스토리: US-C3, US-A1, US-A4, US-A5, US-M1, US-M2, US-M3.

먼저 **A. 질문**에 답해 주세요(각 `[Answer]:` 뒤에 알파벳). 답변 확인 후 **B. 체크리스트**로 설계 산출물을 생성합니다.

---

## A. 설계 확정을 위한 질문

## Question 1: 다국어 Fallback 정책
고객이 선택한 언어의 번역이 특정 메뉴에 없을 때 어떻게 표시할까요?

A) **한국어(기본 언어)로 fallback** (권장)

B) 빈 값/해당 항목 미표시

C) 영어로 fallback 후 한국어

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2: 메뉴 삭제 방식
주문이 메뉴를 참조하므로 삭제 방식을 정해야 합니다.

A) **Soft delete** — 삭제 시 숨김 처리(고객 노출 제외), 과거 주문의 메뉴 참조/이름은 보존 (권장)

B) Hard delete — 물리 삭제(과거 주문에는 주문 시점 메뉴명·가격을 스냅샷으로 저장)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3: 알러지/식이 데이터 모델
알러지와 식이 정보를 어떤 구조로 둘까요?

A) **알러지 = 고정 코드 집합(enum, 아이콘 매핑)** + **식이 플래그 = boolean 집합(비건/할랄/무알콜/돼지고기포함)** (권장)

B) 알러지·식이 모두 자유 태그(문자열)

C) 알러지·식이 모두 고정 코드 집합

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4: 카테고리 구조
메뉴 카테고리를 어떻게 둘까요?

A) **단일 레벨 카테고리** (예: 메인/사이드/음료) + 노출 순서 (권장, PoC)

B) 2단계 계층(대분류/소분류)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5: 메뉴 노출/품절 제어
고객 화면 노출 제어를 어느 수준까지 둘까요?

A) **노출 여부(on/off) + 품절(sold out) 표시** 둘 다 (품절은 노출하되 주문 불가) (권장)

B) 노출 여부(on/off)만

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 6: "먹는 방법(How to eat)" 데이터
"먹는 방법" 안내는 어떻게 관리할까요?

A) **메뉴별 다국어 자유 텍스트**(번역 입력에 포함) (권장)

B) 공통 가이드(아이콘/표준 문구) 세트에서 선택

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## B. 산출물 생성 체크리스트 (답변 승인 후 진행)

- [x] `domain-entities.md` — Menu/Category/MenuTranslation/Tag/MenuTag/AllergyCode/DietFlag/PetOption/StoreNotice 엔티티·관계
- [x] `business-logic-model.md` — 메뉴 현지화 조회 로직, 관리자 CRUD/정렬/태그/펫·안내 처리 흐름
- [x] `business-rules.md` — 검증(필수/가격), fallback, soft delete, 품절, 노출 규칙 + ⚙️PBT 속성(PBT-01 식별)
- [x] `frontend-components.md` — 고객 MenuBrowse 계층/상태 + 운영자 MenuAdmin/TagManager/PetOption/Notice 폼·검증·API 연동
