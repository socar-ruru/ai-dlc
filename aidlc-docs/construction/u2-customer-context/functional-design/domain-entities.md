# U2 도메인 엔티티 — Customer Context & Accessibility

## CustomerContext 엔티티

| 필드 | 타입 | 설명 |
|---|---|---|
| id | UUID (PK) | 자동 생성 |
| sessionId | VARCHAR / NULL | 테이블 세션 소프트 참조 (FK 없음, U3/U4 바인딩 전 nullable) |
| lang | VARCHAR(4) | 선택 언어 ('ko' / 'en' / 'ja' / 'zh'), 기본값 'ko' |
| accessibilityOptions | JSON ([]string) | 접근성 옵션 배열 (LARGE_TEXT / HIGH_CONTRAST / SILENT_MODE) |
| situationOptions | JSON ([]string) | 상황 옵션 배열 (PET / DIETARY / MINIMAL_STAFF) |
| createdAt | DATETIME | 생성 시각 (자동) |
| updatedAt | DATETIME | 갱신 시각 (자동) |

**인덱스**: `sessionId` (운영자 콘솔 세션 기반 조회용)

### 소프트 참조 설계 결정

온보딩은 첫 주문 이전에 수행되므로 `sessionId` 는 온보딩 시점에는 null.
U3 주문 생성 시 `PUT /context/:id/session` 으로 바인딩(Soft Reference 패턴).
TypeORM FK 없이 `varchar nullable` 로 구현하여 사이클 의존을 방지한다.

## ResponseGuide (집계, 비영속)

응대 가이드는 DB에 저장하지 않는다.
`ResponseGuideMapper.map(context)` 가 매 요청마다 결정론적으로 생성한다.

| 필드 | 타입 | 설명 |
|---|---|---|
| contextId | string | 원본 컨텍스트 ID |
| sessionId | string / null | 세션 참조 |
| items | ResponseGuideItem[] | 비민감 응대 가이드 목록 |

### ResponseGuideItem

| 필드 | 타입 | 설명 |
|---|---|---|
| message | string | 응대 방식 메시지 (예: "영어 안내 필요") |
| category | 'LANGUAGE' / 'ACCESSIBILITY' / 'SITUATION' | 분류 코드 |
