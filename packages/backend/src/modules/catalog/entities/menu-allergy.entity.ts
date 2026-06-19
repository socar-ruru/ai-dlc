import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { AllergyCode } from '@cto/shared';
import { Menu } from './menu.entity';

@Entity('menu_allergy')
@Index(['menu', 'allergyCode'], { unique: true })
export class MenuAllergy {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Menu, (m) => m.allergies, { onDelete: 'CASCADE' })
  menu!: Menu;

  @Column({ type: 'varchar', length: 16 })
  allergyCode!: AllergyCode;
}
