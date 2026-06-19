import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TableSession } from './table-session.entity';

/**
 * Table(테이블) 엔티티.
 * 매장(storeId) 소속, 테이블 번호(tableNo)는 매장 내 고유.
 * QR 토큰은 실시간 생성이므로 DB 저장 안 함(상태 없음).
 */
@Entity('table')
@Index(['storeId', 'tableNo'], { unique: true })
export class Table {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  storeId!: string;

  /** 매장 내 식별자 (예: '1', 'A-1', '테라스-2'). */
  @Column({ type: 'varchar', length: 50 })
  tableNo!: string;

  @Column({ default: true })
  isActive!: boolean;

  @OneToMany(() => TableSession, (s) => s.table)
  sessions!: TableSession[];
}
