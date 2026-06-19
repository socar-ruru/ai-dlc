# U2 비즈니스 규칙 — Customer Context & Accessibility

## BR-U2-1: 언어 기본값
선택하지 않으면 `ko` (한국어) 가 기본값으로 적용된다.
건너뛰기(skip) 시 기본값으로 진행.

## BR-U2-2: 소프트 참조 (sessionId nullable)
온보딩 컨텍스트는 첫 주문 이전에 생성되므로 `sessionId` 는 처음에 null.
주문 생성(U3) 시 서버가 `PUT /context/:id/session` 으로 바인딩한다.

## BR-U2-3: 온보딩 중 변경 허용
주문 도중 설정 변경 (`PUT /context/:id`) 이 가능하며 즉시 반영된다(US-C2).

## BR-U2-4: 응대 가이드 비민감성 (US-S3, NFR-프라이버시)
응대 가이드 메시지에는 장애명·진단명·개인 식별 정보를 절대 포함하지 않는다.
가능한 메시지 예시:
- "영어 안내 필요", "일본어 안내 필요", "중국어 안내 필요"
- "화면/텍스트 중심 안내 선호"
- "소리 없는 안내 선호"
- "펫 물그릇 요청"
- "알러지 확인 필요"
- "직원 도움 최소화 요청"

## BR-U2-5: 응대 가이드 결정성 (PBT-03)
동일한 컨텍스트(lang + accessibilityOptions + situationOptions) 입력에 대해
`ResponseGuideMapper.map()` 는 항상 동일한 가이드 목록을 반환한다.
외부 상태(DB/시간/랜덤) 비의존 순수 함수.

## BR-U2-6: 중복 메시지 제거
`LARGE_TEXT` 와 `HIGH_CONTRAST` 는 동일 응대 메시지("화면/텍스트 중심 안내 선호")를 생성하므로
동시 선택 시 메시지를 한 번만 포함한다.

## BR-U2-7: ko 언어는 언어 가이드 미생성
기본 언어(ko) 선택 시 "한국어 안내 필요" 가이드는 생성하지 않는다.
비기본 언어(en/ja/zh) 선택 시에만 가이드 생성.

## BR-U2-8: 접근성 CSS 클래스 전역 적용
`LARGE_TEXT` → body 에 `a11y-large-text` 클래스 추가.
`HIGH_CONTRAST` → body 에 `a11y-high-contrast` 클래스 추가.
`SILENT_MODE` → body 에 `data-silent-mode="true"` 속성 추가.
