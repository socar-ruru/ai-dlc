import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { PetOptionType } from '@cto/shared';

@Entity('pet_option')
export class PetOption {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  storeId!: string;

  @Column({ type: 'varchar', length: 16 })
  type!: PetOptionType;

  @Column({ default: true })
  isEnabled!: boolean;

  @Column()
  label!: string;
}
