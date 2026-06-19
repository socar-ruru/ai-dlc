import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { SessionStatus } from '@cto/shared';
import { Table } from './table.entity';

/**
 * TableSession(테이블 세션) 엔티티.
 * 세션 라이프사이클: 첫 주문 시 자동 생성(active) → 직원 체크리스트 완료 시 completed.
 * completed 이후 새 손님 첫 주문 시 신규 세션 생성(이전 세션과 분리).
 * U4b(이동/병합)는 제외 범위.
 */
@Entity('table_session')
@Index(['tableId', 'status'])
export class TableSession {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  tableId!: string;

  @ManyToOne(() => Table, (t) => t.sessions, { onDelete: 'CASCADE' })
  table!: Table;

  /** 매장 ID (편의 비정규화, 집계/필터에 자주 사용). */
  @Column()
  storeId!: string;

  @Column({ type: 'varchar', default: 'active' })
  status!: SessionStatus;

  @CreateDateColumn()
  startedAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  /** 세션 완료 시각(완료 처리 시 기록). */
  @Column({ type: 'datetime', nullable: true })
  completedAt!: Date | null;
}
