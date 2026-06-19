# U2 비즈니스 로직 모델 — Customer Context & Accessibility

## 핵심 흐름

```
[고객 온보딩 화면]
  |  언어/접근성/상황 선택
  v
POST /context → CustomerContextService.create()
  |  CustomerContext 엔티티 영속화 (sessionId=null)
  v
[메뉴 화면 진입] ← contextId 로컬 보관
  |
  | (U3 주문 생성 시)
  v
PUT /context/:id/session → CustomerContextService.bindSession()
  |  sessionId 연결
  v
[운영자 콘솔]
GET /operator/response-guide?sessionId=...
  → CustomerContextService.getResponseGuideBySession()
  → ResponseGuideMapper.map(context) → ResponseGuide
```

## ResponseGuideMapper 매핑 로직

```
CustomerContext
  ├── lang = 'en'  →  [{ message: "영어 안내 필요", category: "LANGUAGE" }]
  ├── lang = 'ja'  →  [{ message: "일본어 안내 필요", category: "LANGUAGE" }]
  ├── lang = 'zh'  →  [{ message: "중국어 안내 필요", category: "LANGUAGE" }]
  ├── lang = 'ko'  →  [] (기본값, 가이드 없음)
  │
  ├── accessibilityOptions includes LARGE_TEXT   →  "화면/텍스트 중심 안내 선호" (ACCESSIBILITY)
  ├── accessibilityOptions includes HIGH_CONTRAST → "화면/텍스트 중심 안내 선호" (ACCESSIBILITY, dedup)
  ├── accessibilityOptions includes SILENT_MODE   → "소리 없는 안내 선호" (ACCESSIBILITY)
  │
  ├── situationOptions includes PET           →  "펫 물그릇 요청" (SITUATION)
  ├── situationOptions includes DIETARY       →  "알러지 확인 필요" (SITUATION)
  └── situationOptions includes MINIMAL_STAFF →  "직원 도움 최소화 요청" (SITUATION)
```

## 접근성 Provider 연동

`AccessibilityProvider` (React Context) 는 선택된 옵션을 `<body>` 클래스/data-attribute 로 반영.
모든 하위 컴포넌트는 CSS 선택자로 접근성 모드를 감지한다.

```css
body.a11y-large-text  → 폰트 크기 1.4x 이상
body.a11y-high-contrast → 배경/텍스트 대비 강화
body[data-silent-mode="true"] → 소리/진동 비활성화 처리
```

## 스토리 커버리지

| 스토리 | 로직 |
|---|---|
| US-C2 온보딩 | create/update context, Provider 연동 |
| US-A2 저시력 | AccessibilityProvider LARGE_TEXT/HIGH_CONTRAST |
| US-S3 응대 가이드 | ResponseGuideMapper.map() → 비민감 가이드 |
