import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * OrderHistory(주문 이력) 엔티티.
 * 세션 완료(completeSession) 시 활성 Order를 이 테이블로 이동(스냅샷).
 * 과거 이력 조회(US-S11, U4b)가 주 사용처. U4a에서는 엔티티 선언만 포함.
 * 실제 데이터 이동은 completeSession 트랜잭션에서 수행.
 */
@Entity('order_history')
@Index(['tableId', 'completedAt'])
@Index(['storeId', 'completedAt'])
export class OrderHistory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** 원본 Order의 ID. */
  @Column()
  originalOrderId!: string;

  @Column()
  tableId!: string;

  @Column()
  storeId!: string;

  @Column()
  sessionId!: string;

  /** 주문번호 (채번 결과, [mmdd]-[seq]). */
  @Column({ type: 'varchar', length: 20 })
  orderNo!: string;

  /** 총액 (스냅샷). */
  @Column({ type: 'int' })
  totalAmount!: number;

  /** JSON 직렬화된 주문 항목 스냅샷. */
  @Column({ type: 'text' })
  itemsSnapshot!: string;

  @Column({ type: 'datetime' })
  orderedAt!: Date;

  @Column({ type: 'datetime' })
  completedAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;
}
