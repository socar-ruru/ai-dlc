# U1 Catalog & Menu — NFR Requirements Plan

전역 NFR은 이미 확정되어 있습니다(상속):
- 보안 extension 미적용, 복원력 미적용, PBT **Partial**(PBT-02/03/07/08/09), 배포는 로컬 Docker Compose PoC, 다국어/접근성 NFR.

아래는 U1(Catalog & Menu) 고유의 경량 확정 항목입니다. 각 `[Answer]:` 뒤에 알파벳을 적어주세요.

---

## A. 질문

## Question 1: 메뉴 조회 성능 / 캐싱
고객 메뉴 조회(getMenu)의 성능 전략은?

A) **PoC 수준** — DB 직접 조회, 캐시 없음. 일반 응답 수백 ms 내 (권장)

B) 인메모리 캐시 도입(메뉴 변경 시 무효화)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2: 테스트 런너 / PBT 프레임워크 (PBT-09)
U1 테스트 스택을 확정합니다.

A) **Jest + ts-jest + fast-check**(PBT) (권장, NestJS/React 친화)

B) Vitest + fast-check

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3: 메뉴 데이터 규모 / 페이지네이션
고객 메뉴 조회에 페이지네이션이 필요할까요?

A) **불필요** — 매장당 메뉴 수십~수백 규모, 카테고리별 일괄 반환 (권장, PoC)

B) 필요 — 페이지네이션/지연 로딩 적용

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## B. 산출물 생성 체크리스트 (답변 승인 후 진행)

- [x] `nfr-requirements.md` — U1 성능/사용성(접근성)/유지보수/테스트 NFR + 전역 NFR 상속 정리, 적용/N/A 요약
- [x] `tech-stack-decisions.md` — NestJS/TypeORM/MySQL/React, 테스트(Jest+fast-check), 캐싱/페이지네이션 결정, PBT-09 프레임워크 명시
