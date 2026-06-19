# 병렬 개발 계획 (Claude Workflows) — CONSTRUCTION 잔여 단위

U1 완료 후, 의존성이 없는 단위를 **멀티에이전트 워크플로우**로 병렬 개발하기 위한 계획.

## 1. 의존성 → 병렬 가능성 분석
`unit-of-work-dependency.md` 기준:

| 단위 | 의존 | 현재 착수 가능? |
|---|---|---|
| U1 Catalog | — | ✅ 완료 |
| U2 Customer Context | shared, (soft U4) | ✅ 즉시 (독립) |
| U4a Table/Session 기반 | shared, common(token) | ✅ 즉시 (독립) |
| U3 Ordering | U1, U2, **U4a** | ⛔ U2·U4a 후 |
| U4b 이동/병합/이력 | **U3** | ⛔ U3 후 |
| U5 Operator Console | U1, U2, U3, U4 | ⛔ 전부 후 |

**핵심**: U2와 U4a는 서로 독립 + 의존(U1/shared/common)만 충족됨 → **동시 개발 가능**.

## 2. 병렬 Wave 계획

```
Wave 1 (병렬 ×2):  U2 Customer Context   ||   U4a Table/Session 기반
        ↓ 통합·검증
Wave 2 (단일):     U3 Ordering            (U1+U2+U4a 소비)
        ↓ 통합·검증
Wave 3 (단일):     U4b 이동/병합/이력      (U3 소비)
        ↓ 통합·검증
Wave 4 (단일):     U5 Operator Console     (전 단위 소비)
        ↓
Build & Test (전 단위 통합 테스트)
```

- 진짜 병렬은 **Wave 1**(U2+U4a). 이후는 의존 사슬상 순차.
- (옵션) U5는 내부 슬라이스(상태/SSE · 직원호출 · 체크리스트 · 요청로그)로 나눠 의존 충족 후 **에이전트 2~3개 병렬** 가능.

## 3. 워크플로우 오케스트레이션 설계

### 에이전트 단위 작업 범위
각 병렬 에이전트는 **한 단위의 전체 construction 슬라이스**를 수행:
`Functional Design → NFR Req → NFR Design → Code Generation(코드+테스트+요약)`
- AI-DLC의 단위별 4개 승인 게이트는 **에이전트 내부에서 배치**(자율 진행)하고, **단위 완료 후 메인 에이전트가 1회 통합 리뷰**로 승인 게이트를 대체.
- 산출물: 코드(packages/...) + `aidlc-docs/construction/{unit}/...` 설계 문서 + 단위 요약.

### 충돌 방지 (중요)
모듈 코드는 디렉토리가 분리(예: `modules/customer-context` vs `modules/table-session`)되어 충돌 적음. 단, **통합 지점 파일은 에이전트가 직접 수정 금지**:
- `packages/shared/src/index.ts` (export 추가)
- `packages/backend/src/app.module.ts` (모듈 등록)
- `packages/frontend-*/src/main.tsx` (화면 조립/라우팅)
- 루트/패키지 `package.json` (의존성 추가)

→ 각 에이전트는 위 변경을 직접 하지 않고 **"통합 매니페스트"**(필요한 export/모듈 등록/의존성 목록)를 구조화 출력으로 반환. **메인 에이전트가 통합 매니페스트를 모아 일괄 적용** → 충돌 0.

### 격리(Isolation)
- 각 병렬 에이전트는 `isolation: "worktree"`(독립 git worktree)에서 작업하여 동시 파일 쓰기 충돌 방지.
- Wave 종료 시 메인 에이전트가 worktree 결과를 main 작업트리로 취합 + 통합 매니페스트 적용.

### 검증 (각 Wave 후)
- 통합 후 메인 에이전트: `tsc --noEmit`(build) + `eslint`(lint) + `jest`(test, PBT 포함) 실행.
- (옵션) 단위별 산출물에 대해 **code-reviewer 서브에이전트**로 적대적 검증(설계·규칙 준수, 누락 스토리).

## 4. Workflow 스크립트 구조(개념)
```
phase('Wave1-build')
const w1 = await parallel([
  () => agent(buildUnitPrompt('U2 Customer Context'), {isolation:'worktree', schema: UNIT_RESULT}),
  () => agent(buildUnitPrompt('U4a Table/Session'),   {isolation:'worktree', schema: UNIT_RESULT}),
])
// 메인: 통합 매니페스트 적용 + build/lint/test
phase('Wave2'); const u3 = await agent(buildUnitPrompt('U3 Ordering'), {...})
phase('Wave3'); const u4b = await agent(buildUnitPrompt('U4b'), {...})
phase('Wave4'); const u5 = await agent(buildUnitPrompt('U5 Operator'), {...})
```
- `UNIT_RESULT` 스키마: { filesWritten[], integrationManifest:{ sharedExports[], backendModules[], frontendMounts[], deps[] }, storiesImplemented[], notes }
- 각 단위 프롬프트에는 해당 단위의 unit-of-work 정의 + 의존 단위 인터페이스 + 코딩 규칙(요구사항/설계 문서 경로) 주입.

## 5. AI-DLC 게이트 정합성 (사용자 확인 필요)
병렬 실행은 단위별 4개 승인 게이트를 **단위당 1회 통합 리뷰로 축약**합니다.
- 장점: 속도/토큰 효율, 독립 모듈 동시 진행.
- 트레이드오프: 단위 내부 단계별 개입 기회 감소(완료 후 일괄 리뷰).
- 대안: Wave 1만 병렬, 나머지는 기존 per-stage 게이트 유지(혼합).

## 6. 확정 실행 방식 (사용자 결정)
- **게이트**: 단위당 1회 통합 리뷰(배치). 에이전트가 FD→NFR→NFRD→CodeGen 자율 수행.
- **범위**: 전체 Wave 자동 진행(Wave 1~4, 각 Wave 후 통합+검증 에이전트).
- **충돌 방지(확정)**: worktree 대신 **디스조인트 경로 직접 쓰기 + 통합 매니페스트**.
  - 빌드 에이전트는 자기 모듈 디렉토리(`packages/backend/src/modules/{unit}`, 프론트 해당 폴더)만 작성.
  - 통합 지점 파일(`shared/index.ts`, `app.module.ts`, `main.tsx`, `package.json`)은 **직접 수정 금지** → 매니페스트로 반환.
  - 각 Wave 후 **integrate+verify 에이전트**가 매니페스트 적용 + `yarn install`→`tsc`→`eslint`→`jest` 실행(가능 환경에서) 후 결과 보고.
- 실행 후 메인이 결과/검증 종합하여 사용자에게 통합 리뷰 제시.
