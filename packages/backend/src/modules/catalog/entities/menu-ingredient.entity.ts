import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Lang } from '@cto/shared';
import { Menu } from './menu.entity';

@Entity('menu_ingredient')
export class MenuIngredient {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Menu, (m) => m.ingredients, { onDelete: 'CASCADE' })
  menu!: Menu;

  @Column({ type: 'varchar', length: 8 })
  lang!: Lang;

  @Column()
  text!: string;
}
