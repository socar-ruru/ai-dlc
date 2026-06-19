# U2 프론트엔드 컴포넌트 — Customer Context & Accessibility

## 고객 SPA

### OnboardingScreen
- **위치**: `packages/frontend-customer/src/onboarding/OnboardingScreen.tsx`
- **책임**: US-C2 온보딩 화면. 언어/접근성/상황 선택 폼 + API 저장.
- **Props**: `onComplete(context: CustomerContextView)`, `onSkip()`
- **연동**: `useLanguage()`, `useAccessibility()` Provider 훅, `createContext` API

### LanguageProvider
- **위치**: `packages/frontend-customer/src/providers/LanguageProvider.tsx`
- **책임**: 전역 언어 상태 주입. `useLanguage()` 훅 제공.
- **Props**: `initialLang?: Lang`, `children`

### AccessibilityProvider
- **위치**: `packages/frontend-customer/src/providers/AccessibilityProvider.tsx`
- **책임**: 전역 접근성 옵션 상태. `<body>` 클래스/data-attribute 사이드 이펙트.
- **Props**: `initialOptions?: AccessibilityOption[]`, `children`
- **훅**: `useAccessibility()` → `{ options, setOptions, hasOption }`

## 운영자 콘솔 SPA

### ResponseGuidePanel
- **위치**: `packages/frontend-operator/src/response-guide/ResponseGuidePanel.tsx`
- **책임**: US-S3 응대 가이드 표시. 세션 ID 기반 가이드 조회 + 목록 렌더링.
- **Props**: `sessionId: string`
- **연동**: `fetchResponseGuide(sessionId)` API
- **민감정보 비노출**: 서버가 비민감 메시지만 반환하므로 클라이언트는 그대로 표시.

## data-testid 목록

| testid | 설명 |
|---|---|
| `onboarding-screen` | 온보딩 화면 루트 |
| `onboarding-lang-section` | 언어 선택 fieldset |
| `onboarding-lang-{ko/en/ja/zh}` | 언어 라디오 버튼 |
| `onboarding-a11y-section` | 접근성 옵션 fieldset |
| `onboarding-a11y-{LARGE_TEXT/HIGH_CONTRAST/SILENT_MODE}` | 접근성 체크박스 |
| `onboarding-situation-section` | 상황 옵션 fieldset |
| `onboarding-situation-{PET/DIETARY/MINIMAL_STAFF}` | 상황 체크박스 |
| `onboarding-submit` | 시작하기 버튼 |
| `onboarding-skip` | 건너뛰기 버튼 |
| `onboarding-error` | 오류 메시지 |
| `response-guide-panel` | 응대 가이드 패널 루트 |
| `response-guide-item` | 개별 가이드 항목 |
| `response-guide-empty` | 가이드 없음 상태 |
| `response-guide-error` | 오류 메시지 |
