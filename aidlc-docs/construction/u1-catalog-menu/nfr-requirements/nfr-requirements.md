# U1 Catalog & Menu — NFR Requirements

## 1. 전역 NFR 상속 (requirements.md §8)
| 분류 | 적용 | U1 관련성 |
|---|---|---|
| 접근성(다국어/큰글씨/고대비/시각중심) | ✅ | **높음** — 메뉴 표시가 접근성 핵심 |
| 성능(SSE 2초) | ✅(전역) | N/A — U1은 SSE 미사용(U5) |
| 프라이버시(민감정보 비노출) | ✅ | 낮음 — U1은 메뉴 데이터로 민감정보 없음 |
| 보안 baseline | ❌ 미적용 | N/A |
| 복원력 baseline | ❌ 미적용 | N/A |
| PBT | ✅ Partial | **적용** — 조회/직렬화/검증 속성 |
| 배포 | 로컬 Docker Compose | 공통 |

## 2. U1 고유 NFR
- **NFR-U1-성능**: 메뉴 조회는 DB 직접 조회(캐시 없음, Q1=A). 매장당 수십~수백 메뉴 기준 일반 응답 수백 ms 내. 페이지네이션 불필요(Q3=A).
- **NFR-U1-사용성/접근성**: 다국어 fallback(ko), 알러지 아이콘/식이 배지 일관 표시, 큰글씨·고대비 모드 호환, 터치 친화(최소 44x44px).
- **NFR-U1-유지보수**: 모듈 경계 준수(CatalogModule), 최소 접근 권한(서비스/리포지토리 private 우선), DTO/타입은 `packages/shared` 공유.
- **NFR-U1-테스트**: 단위 + 주요 API 통합(전역 Q11=B). PBT Partial 적용.

## 3. PBT 적용 (Partial: PBT-02/03/07/08/09)
| 규칙 | U1 적용 | 비고 |
|---|---|---|
| PBT-02 Round-trip | ✅ | MenuView DTO ↔ JSON 직렬화 |
| PBT-03 Invariant | ✅ | 정렬 단조성, 노출 필터, fallback 결정성, reorder 집합 보존 |
| PBT-07 Generator | ✅ | 유효 Menu/Translation/AllergyCode 도메인 생성기 |
| PBT-08 Shrinking/Seed | ✅ | fast-check 기본 shrinking + 실패 시 seed 로깅 |
| PBT-09 Framework | ✅ | fast-check (tech-stack-decisions.md) |
| PBT-01/04/05/06/10 | advisory(비강제) | PBT-01 속성 식별은 FD에 기재, PBT-10 예시 테스트 병행 권장 |

## 4. 컴플라이언스 요약
- 보안/복원력: **N/A**(미적용 extension) — 비차단.
- PBT: 위 표대로 충족 예정 — 비차단.
- 접근성: U1에서 핵심 충족.
