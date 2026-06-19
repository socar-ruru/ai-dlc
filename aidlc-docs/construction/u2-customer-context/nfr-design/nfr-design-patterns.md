# U2 NFR 설계 패턴 — Customer Context & Accessibility

## 패턴 1: Soft Reference (소프트 참조)

**문제**: 온보딩 컨텍스트는 테이블 세션 생성 이전에 존재한다.
세션 참조를 FK로 강제하면 온보딩 → 주문 흐름에서 순서 강제가 필요해진다.

**해결**: `sessionId varchar nullable` — FK 없이 값만 보관.
U3 주문 생성 시 `PUT /context/:id/session` 으로 후행 바인딩.

**장점**: U2 ↔ U4 모듈 사이클 의존 없음, 테스트 단순화.

## 패턴 2: Pure Function Mapper (순수 함수 매퍼)

**문제**: 응대 가이드는 컨텍스트에서 결정론적으로 파생되어야 한다.
저장/캐시 시 동기화 문제가 생길 수 있다.

**해결**: `ResponseGuideMapper.map()` — 매 요청마다 재계산하는 순수 함수.
외부 상태(DB/시간/랜덤) 없음 → 단위 테스트/PBT 완전 가능.

**트레이드오프**: 복잡한 매핑이면 비용이 있으나, PoC 규모에서는 무시 가능.

## 패턴 3: CSS Body Class Toggle (전역 접근성 적용)

**문제**: 접근성 모드(큰글씨/고대비)를 모든 하위 컴포넌트에 각각 prop으로 전달하는 것은 과부하.

**해결**: `AccessibilityProvider` 가 `useEffect` 에서 `document.body.classList` 를 조작.
하위 컴포넌트는 CSS `body.a11y-large-text .some-class { ... }` 선택자로 자동 적용.

**장점**: 컴포넌트 수정 없이 스타일만 추가하면 접근성 모드 지원 가능.

## 패턴 4: Privacy-by-Design (설계 단계 프라이버시)

**문제**: 장애명·진단명 등 민감 정보가 직원 화면에 노출될 위험.

**해결**: 매핑 계층(`ResponseGuideMapper`) 에서 민감 정보를 응대 방식으로 변환.
원본 컨텍스트 값(`accessibilityOptions: ['SILENT_MODE']`)은 운영자 API에서 응답에 포함하지 않음.
운영자는 `items: [{ message: "소리 없는 안내 선호", category: "ACCESSIBILITY" }]` 만 받는다.

**검증**: PBT-03 비민감성 invariant 테스트가 이 속성을 자동 확인.
