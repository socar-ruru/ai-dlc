# U2 비기능 요구사항 — Customer Context & Accessibility

## NFR-U2-1: 프라이버시 (최우선)
- 응대 가이드에 장애명·진단명·개인 식별 정보 절대 미포함.
- 서버의 `ResponseGuideMapper` 가 유일한 변환 지점이며, 비민감 메시지만 출력하도록 설계.
- 직원 화면에는 가이드 메시지만 도달; 원본 컨텍스트(lang/accessibilityOptions 값)는 운영자 콘솔에 직접 노출하지 않음.

## NFR-U2-2: 접근성 (CSS 레벨 전역 적용)
- 큰글씨 모드: 최소 44×44px 터치 영역, 폰트 크기 증가.
- 고대비 모드: WCAG AA 이상 명도 대비비.
- 소리없는 안내: `data-silent-mode` 로 SPA 전역 소리 이벤트 차단.
- 온보딩 폼: fieldset/legend 시맨틱, aria-labelledby, role="alert" 에러.

## NFR-U2-3: 결정론적 매핑 (테스트 가능성)
- `ResponseGuideMapper.map()` 는 순수 함수. 동일 입력 = 동일 출력.
- 단위 테스트와 PBT 로 충분히 검증 가능; 외부 IO 없음.

## NFR-U2-4: 성능 (PoC 수준)
- 컨텍스트 저장/조회: 단순 PK/index 조회, 응답시간 < 100ms (로컬 환경 기준).
- 온보딩 화면 초기 렌더: 서버 의존 없이 즉시 표시(정적 폼).

## NFR-U2-5: 보안 (PoC 제외)
- Security Baseline Extension 미적용(Q12=B).
- 인증 없음 — PoC 전제.

## NFR-U2-6: 복원력 (PoC 제외)
- Resiliency Baseline Extension 미적용(Q13=B).

## NFR-U2-7: 테스트 커버리지 (PBT Partial)
- **PBT-02**: CustomerContextView JSON round-trip.
- **PBT-03**: ResponseGuideMapper 결정성 + 비민감성 invariant.
- **PBT-07**: `customerContextArb` 도메인 생성기.
- 예시 기반: 핵심 케이스(온보딩 저장, API 오류, NotFoundException, 민감정보 비노출 UI).
