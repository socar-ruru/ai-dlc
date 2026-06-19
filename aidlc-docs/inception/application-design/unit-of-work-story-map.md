# Unit of Work — Story Map

전 스토리(US-C/A/S/M)의 단위 귀속. 각 스토리는 수직 슬라이스(BE+FE)로 한 단위에 주(主) 귀속하며, 일부는 타 단위와 협력.

## 매핑 테이블

| 스토리 | 주 귀속 단위 | 협력 단위 |
|---|---|---|
| US-C1 QR/NFC 접속 | U4 TableSession | — |
| US-C2 상황 선택 온보딩 | U2 Context | — |
| US-C3 맞춤 메뉴판 | U1 Catalog | U2(모드 적용) |
| US-C4 장바구니/옵션 | U3 Ordering | U1(가격) |
| US-C5 주문 생성/확정 | U3 Ordering | U4a(세션), U1(검증) |
| US-C6 주문 상태 확인 | U5 Operator | — |
| US-C7 현재 세션 내역(공유) | U3 Ordering | U4a(세션) |
| US-C8 직원 호출 | U5 Operator | — |
| US-A1 외국인(언어/재료/알러지) | U1 Catalog | U2 |
| US-A2 저시력(큰글씨/고대비) | U2 Context | — |
| US-A3 청각(상태/호출 시각) | U5 Operator | U2 |
| US-A4 반려동물(요청/안내) | U1 Catalog(펫옵션/안내) | U5(요청 로그) |
| US-A5 식이제한(알러지/식이 강조) | U1 Catalog | U2 |
| US-S1 대시보드(SSE)+언어 | U5 Operator | — |
| US-S2 주문 상태 수동 변경 | U5 Operator | — |
| US-S3 응대 가이드(비민감) | U2 Context | U5(표시) |
| US-S4 서비스 체크리스트 | U5 Operator | U4(완료 연계) |
| US-S5 직원 호출 응답 | U5 Operator | — |
| US-S6 주문 삭제(직권) | U5 Operator | U3 |
| US-S7 펫/요청 로그 | U5 Operator | U1 |
| US-S8 세션 완료/정산 | U4 TableSession | U5(체크리스트) |
| US-S9 테이블 이동 | U4 TableSession | U3 |
| US-S10 테이블 병합 정산 | U4 TableSession | U3 |
| US-S11 과거 내역 | U4 TableSession | — |
| US-M1 메뉴+다국어 입력 | U1 Catalog | — |
| US-M2 태그 관리 | U1 Catalog | — |
| US-M3 펫 옵션/매장 안내 | U1 Catalog | — |
| US-M4 테이블 등록/QR | U4 TableSession | — |
| US-M5 요청 로그 조회 | U5 Operator | — |

## 단위별 스토리 수 요약
| 단위 | 주 귀속 스토리 |
|---|---|
| U1 Catalog & Menu | US-C3, A1, A4, A5, M1, M2, M3 (7) |
| U2 Customer Context | US-C2, A2, S3 (3) |
| U3 Ordering | US-C4, C5, C7 (3) |
| U4 Table & Session Ops | US-C1, S8, S9, S10, S11, M4 (6) |
| U5 Operator Console & Realtime | US-C6, C8, A3, S1, S2, S4, S5, S6, S7, M5 (10) |

**검증**: 전 스토리(US-C1~C8, US-A1~A5, US-S1~S11, US-M1~M5 = 28건) 모두 단위에 배정됨. ✅
