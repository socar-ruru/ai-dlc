import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CategoryTranslation } from './category-translation.entity';
import { Menu } from './menu.entity';

@Entity('category')
@Index(['storeId', 'displayOrder'])
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  storeId!: string;

  @Column()
  code!: string;

  @Column({ type: 'int', default: 0 })
  displayOrder!: number;

  @Column({ default: true })
  isActive!: boolean;

  @OneToMany(() => CategoryTranslation, (t) => t.category, { cascade: true, eager: true })
  translations!: CategoryTranslation[];

  @OneToMany(() => Menu, (m) => m.category)
  menus!: Menu[];
}
