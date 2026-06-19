# U2 코드 요약 — Customer Context & Accessibility

## 작성 파일 목록

### 공유 타입 (`packages/shared/src/context/`)
| 파일 | 설명 |
|---|---|
| `enums.ts` | `AccessibilityOption`, `SituationOption` 상수/타입/가드 |
| `types.ts` | `CustomerContextView`, `CustomerContextInput`, `ResponseGuide`, `ResponseGuideItem`, `ResponseGuideCategory` |

### 백엔드 (`packages/backend/src/modules/customer-context/`)
| 파일 | 역할 |
|---|---|
| `entities/customer-context.entity.ts` | TypeORM 엔티티. JSON 컬럼(접근성/상황 배열), sessionId nullable |
| `dto/customer-context.dto.ts` | `UpsertCustomerContextDto`, `BindSessionDto`, `GetGuideQueryDto` (class-validator) |
| `response-guide.mapper.ts` | 순수 함수 매퍼. 컨텍스트 → 비민감 가이드. PBT-03 대상 |
| `customer-context.service.ts` | 생성/조회/갱신/바인딩/가이드 생성 오케스트레이션 |
| `customer-context.controller.ts` | REST 엔드포인트 정의 |
| `customer-context.module.ts` | NestJS 모듈 등록, `CustomerContextService` export |

### 백엔드 테스트
| 파일 | PBT |
|---|---|
| `__tests__/arbitraries.ts` | PBT-07: `customerContextArb` 생성기 |
| `__tests__/response-guide.mapper.spec.ts` | PBT-03 결정성 + 비민감성 invariant, 예시 기반 |
| `__tests__/customer-context.service.spec.ts` | PBT-02 round-trip, 예시 기반(create/getById/bindSession) |

### 프론트엔드 고객 (`packages/frontend-customer/src/`)
| 파일 | 역할 |
|---|---|
| `api.ts` | (갱신) context 생성/갱신/조회 API 함수 추가 |
| `providers/LanguageProvider.tsx` | 전역 언어 Context + `useLanguage()` 훅 |
| `providers/AccessibilityProvider.tsx` | 전역 접근성 Context + body 클래스 사이드 이펙트 + `useAccessibility()` 훅 |
| `onboarding/OnboardingScreen.tsx` | 온보딩 화면 컴포넌트 (US-C2) |
| `onboarding/OnboardingScreen.test.tsx` | 렌더/제출/오류/건너뛰기 예시 기반 테스트 |

### 프론트엔드 운영자 (`packages/frontend-operator/src/`)
| 파일 | 역할 |
|---|---|
| `api.ts` | (갱신) `fetchResponseGuide()` 추가 |
| `response-guide/ResponseGuidePanel.tsx` | 응대 가이드 패널 (US-S3) |
| `response-guide/ResponseGuidePanel.test.tsx` | 가이드 표시/빈상태/오류/민감정보 비노출 테스트 |

## API 엔드포인트 요약

| 메서드 | 경로 | 역할 |
|---|---|---|
| POST | `/api/context` | 온보딩 컨텍스트 생성 |
| PUT | `/api/context/:id` | 컨텍스트 갱신 (주문 중 설정 변경) |
| GET | `/api/context/:id` | 컨텍스트 조회 |
| PUT | `/api/context/:id/session` | 세션 ID 바인딩 (U3 연계) |
| GET | `/api/operator/response-guide` | 응대 가이드 조회 (?contextId= 또는 ?sessionId=) |
| GET | `/api/operator/context` | 세션 기반 컨텍스트 조회 (?sessionId=) |

## 통합 지점 (integrationManifest, 직접 수정 금지)

| 파일 | 필요 변경 |
|---|---|
| `packages/shared/src/index.ts` | `export * from './context/enums'`, `export * from './context/types'` 추가 |
| `packages/backend/src/app.module.ts` | `CustomerContextModule` import 추가 |
| `packages/frontend-customer/src/main.tsx` | `LanguageProvider`, `AccessibilityProvider`, `OnboardingScreen` 마운트 |
| `packages/frontend-operator/src/main.tsx` | `ResponseGuidePanel` 마운트 (세션 ID prop 필요) |

## PBT 적용 요약

| ID | 속성 | 파일 |
|---|---|---|
| PBT-02 | CustomerContextView JSON round-trip | `customer-context.service.spec.ts` |
| PBT-03 | ResponseGuideMapper 결정성 invariant | `response-guide.mapper.spec.ts` |
| PBT-03 | 비민감성 invariant (민감 키워드 미포함) | `response-guide.mapper.spec.ts` |
| PBT-07 | `customerContextArb` 도메인 생성기 | `arbitraries.ts` |
