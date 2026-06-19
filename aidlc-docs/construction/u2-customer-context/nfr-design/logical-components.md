# U2 논리 컴포넌트 — Customer Context & Accessibility

## 컴포넌트 구조

```
[고객 SPA]
  AccessibilityProvider (Context)
    LanguageProvider (Context)
      OnboardingScreen
        → createContext API → POST /api/context
        → useLanguage()
        → useAccessibility()
      MenuBrowse (U1, lang prop 주입)

[운영자 콘솔 SPA]
  ResponseGuidePanel
    → fetchResponseGuide API → GET /api/operator/response-guide

[백엔드: CustomerContextModule]
  CustomerContextController
    POST   /context              → create()
    PUT    /context/:id          → update()
    GET    /context/:id          → getById()
    PUT    /context/:id/session  → bindSession()
    GET    /operator/response-guide → getResponseGuide() / getResponseGuideBySession()
    GET    /operator/context     → getBySessionId()

  CustomerContextService
    create()                → Repository.save()
    update()                → Repository.save()
    getById()               → Repository.findOne({ id })
    getBySessionId()        → Repository.findOne({ sessionId })
    bindSession()           → Repository.save()
    getResponseGuide()      → ResponseGuideMapper.map()
    getResponseGuideBySession() → ResponseGuideMapper.map()

  ResponseGuideMapper (pure)
    map(context) → ResponseGuide
      mapLang()
      mapAccessibility()
      mapSituation()

[Shared: @cto/shared]
  context/enums.ts
    ACCESSIBILITY_OPTIONS, AccessibilityOption
    SITUATION_OPTIONS, SituationOption
  context/types.ts
    CustomerContextView, CustomerContextInput
    ResponseGuide, ResponseGuideItem, ResponseGuideCategory
```

## 의존 방향 (단방향)

```
frontend-customer → shared, backend (HTTP)
frontend-operator → shared, backend (HTTP)
backend/CustomerContextModule → shared (타입만)
backend/CustomerContextModule → (U3 주입 없음, U3에서 PUT /context/:id/session 호출)
```

## 외부 의존

- U1 (CatalogModule): 없음
- U3 (OrderingModule): U3가 컨텍스트 ID를 받아 세션 바인딩 요청 (U2는 수동적 수신)
- U4 (TableSessionModule): 없음 (소프트 참조만)
- U5 (OperatorConsoleModule): ResponseGuidePanel 이 `/operator/response-guide` 엔드포인트 사용
