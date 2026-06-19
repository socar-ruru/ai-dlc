# Functional Design — Domain Entities (U4a Table & Session)

## 엔티티 목록

### Table (테이블)

| 필드 | 타입 | 설명 |
|---|---|---|
| id | UUID (PK) | 자동 생성 |
| storeId | string | 소속 매장 |
| tableNo | varchar(50) | 매장 내 테이블 번호 (문자열, 예: '1', 'A-1') |
| isActive | boolean | 비활성(삭제) 여부 |
| sessions | TableSession[] | 세션 연관 |

**인덱스**: (storeId, tableNo) UNIQUE — BR-T1.

---

### TableSession (테이블 세션)

| 필드 | 타입 | 설명 |
|---|---|---|
| id | UUID (PK) | 자동 생성 |
| tableId | UUID (FK → Table) | 소속 테이블 |
| storeId | string | 매장 (비정규화, 집계 편의) |
| status | 'active' \| 'completed' | 세션 상태 |
| startedAt | datetime | 세션 시작 시각 (첫 주문 자동 생성 시점) |
| updatedAt | datetime | 갱신 시각 |
| completedAt | datetime? | 완료 처리 시각 (null=진행 중) |

**인덱스**: (tableId, status) — getActiveSession 성능.

---

### OrderHistory (주문 이력)

| 필드 | 타입 | 설명 |
|---|---|---|
| id | UUID (PK) | 자동 생성 |
| originalOrderId | string | 원본 Order.id |
| tableId | string | 테이블 |
| storeId | string | 매장 |
| sessionId | string | 완료된 세션 |
| orderNo | varchar(20) | 주문번호 ([mmdd]-[seq]) |
| totalAmount | int | 총액 (스냅샷, 원 단위) |
| itemsSnapshot | text | JSON 직렬화 주문 항목 |
| orderedAt | datetime | 원본 주문 시각 |
| completedAt | datetime | 세션 완료 시각 |
| createdAt | datetime | 이력 레코드 생성 시각 |

**인덱스**: (tableId, completedAt), (storeId, completedAt).

---

## 엔티티 관계

```
Table 1──N TableSession
TableSession 1──N OrderHistory (세션 완료 시 이동)
```

- Table ↔ TableSession: OneToMany, cascade DELETE.
- OrderHistory는 세션 완료 트랜잭션에서 Order 스냅샷을 별도 기록(원본 Order 행은 U5에서 관리).
