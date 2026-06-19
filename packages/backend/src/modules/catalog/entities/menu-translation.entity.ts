import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Lang } from '@cto/shared';
import { Menu } from './menu.entity';

@Entity('menu_translation')
@Index(['menu', 'lang'], { unique: true })
export class MenuTranslation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Menu, (m) => m.translations, { onDelete: 'CASCADE' })
  menu!: Menu;

  @Column({ type: 'varchar', length: 8 })
  lang!: Lang;

  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'text', nullable: true })
  howToEat!: string | null;
}
