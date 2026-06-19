import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AccessibilityOption, SituationOption } from '@cto/shared';
import { Lang } from '@cto/shared';

/**
 * CustomerContext 엔티티.
 * 고객의 언어·접근성·상황 선택을 서버에 영속화한다.
 * sessionId 는 U3/U4 에서 바인딩 — 소프트 참조(nullable, FK 없음).
 */
@Entity('customer_context')
@Index(['sessionId'])
export class CustomerContext {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /**
   * 테이블 세션 ID (소프트 참조).
   * 온보딩은 첫 주문 이전이므로 nullable; U3 주문 생성 시 바인딩.
   */
  @Column({ type: 'varchar', nullable: true })
  sessionId!: string | null;

  /** 선택 언어. */
  @Column({ type: 'varchar', length: 4, default: 'ko' })
  lang!: Lang;

  /**
   * 접근성 옵션 배열 (JSON 컬럼).
   * 가능 값: 'LARGE_TEXT' | 'HIGH_CONTRAST' | 'SILENT_MODE'
   */
  @Column({ type: 'json', default: '[]' })
  accessibilityOptions!: AccessibilityOption[];

  /**
   * 상황 옵션 배열 (JSON 컬럼).
   * 가능 값: 'PET' | 'DIETARY' | 'MINIMAL_STAFF'
   */
  @Column({ type: 'json', default: '[]' })
  situationOptions!: SituationOption[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
