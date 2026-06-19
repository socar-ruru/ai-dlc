import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Lang } from '@cto/shared';
import { Category } from './category.entity';

@Entity('category_translation')
@Index(['category', 'lang'], { unique: true })
export class CategoryTranslation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Category, (c) => c.translations, { onDelete: 'CASCADE' })
  category!: Category;

  @Column({ type: 'varchar', length: 8 })
  lang!: Lang;

  @Column()
  name!: string;
}
