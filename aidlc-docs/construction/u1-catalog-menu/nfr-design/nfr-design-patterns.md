# U1 Catalog & Menu — NFR Design Patterns

## 성능 (Performance)
- **직접 조회 + 인덱스**: 캐시 없음. MySQL 인덱스 — Menu(storeId, categoryId, displayOrder), Menu(isVisible, isDeleted), Translation(menuId, lang) 복합.
- **N+1 회피**: getMenu는 카테고리·메뉴·번역·알러지·재료를 조인/배치 로딩(QueryBuilder relations)로 한 번에 적재.
- **응답 형태**: 카테고리 그룹 트리(MenuView[])를 단일 응답으로 반환(페이지네이션 없음).

## 접근성 (Usability/Accessibility)
- **서버 현지화 + fallback**: 서버가 lang 기준 MenuView 생성, 없으면 ko. (결정성 → PBT-03)
- **표현 분리**: 알러지 코드→아이콘 매핑은 클라이언트 상수 테이블. 식이 플래그는 boolean→배지.
- **모드 호환**: 큰글씨/고대비는 U2 Provider의 CSS 변수/클래스로 적용. U1 컴포넌트는 토큰화된 스타일만 사용.

## 검증 (Validation)
- **DTO + class-validator 파이프**: 필수/가격>0/언어 enum/알러지 코드 enum 검증(BR-1~5). 위반 시 422.
- **이중 검증**: FE 폼 즉시 검증 + BE 권위 검증.

## 데이터 무결성
- **Soft delete 패턴**: isDeleted 플래그 + 조회 필터(전역 where). 물리 삭제 없음(BR-10).
- **정렬 일관**: displayOrder 재배열 트랜잭션(BR-13).

## 테스트 (PBT Partial)
- **속성 테스트 설계**:
  - Invariant(PBT-03): getMenu 정렬 단조성, 노출 필터, fallback 결정성, reorder 집합 보존.
  - Round-trip(PBT-02): MenuView DTO ↔ JSON.
  - Generator(PBT-07): 유효 Menu/Translation/AllergyCode 도메인 생성기(`packages/shared` 또는 test util).
  - Shrinking/Seed(PBT-08): fast-check 기본, 실패 seed 로깅.
- **예시 기반 병행(PBT-10)**: 필수 검증·fallback·품절 노출 핵심 케이스.

## 미적용 패턴 (N/A — 비차단)
- 서킷브레이커/재시도/타임아웃(복원력), 오토스케일/샤딩(확장성), 인증/암호화(보안): PoC·extension 미적용으로 **N/A**.
