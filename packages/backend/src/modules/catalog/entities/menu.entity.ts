import {
  Column,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Category } from './category.entity';
import { MenuTranslation } from './menu-translation.entity';
import { MenuAllergy } from './menu-allergy.entity';
import { MenuIngredient } from './menu-ingredient.entity';

@Entity('menu')
@Index(['storeId', 'categoryId', 'displayOrder'])
@Index(['isVisible', 'isDeleted'])
export class Menu {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  storeId!: string;

  @Column()
  categoryId!: string;

  @ManyToOne(() => Category, (c) => c.menus, { onDelete: 'CASCADE' })
  category!: Category;

  @Column({ type: 'int' })
  price!: number;

  @Column({ type: 'varchar', nullable: true })
  imageUrl!: string | null;

  @Column({ type: 'int', default: 0 })
  spiciness!: number;

  @Column({ type: 'int', nullable: true })
  recommendedServings!: number | null;

  @Column({ type: 'int', default: 0 })
  displayOrder!: number;

  // DietFlags (boolean 집합, BR-11)
  @Column({ default: false })
  isVegan!: boolean;

  @Column({ default: false })
  isHalal!: boolean;

  @Column({ default: false })
  isAlcoholFree!: boolean;

  @Column({ default: false })
  containsPork!: boolean;

  @Column({ default: true })
  isVisible!: boolean;

  @Column({ default: false })
  isSoldOut!: boolean;

  // soft delete (BR-10)
  @Column({ default: false })
  isDeleted!: boolean;

  @OneToMany(() => MenuTranslation, (t) => t.menu, { cascade: true, eager: true })
  translations!: MenuTranslation[];

  @OneToMany(() => MenuAllergy, (a) => a.menu, { cascade: true, eager: true })
  allergies!: MenuAllergy[];

  @OneToMany(() => MenuIngredient, (i) => i.menu, { cascade: true, eager: true })
  ingredients!: MenuIngredient[];
}
