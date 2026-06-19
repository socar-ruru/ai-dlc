import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { StoreNoticeCategory } from '@cto/shared';

@Entity('store_notice')
export class StoreNotice {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  storeId!: string;

  @Column({ type: 'varchar', length: 16 })
  category!: StoreNoticeCategory;

  @Column({ type: 'text' })
  content!: string;

  @Column({ default: true })
  isActive!: boolean;
}
