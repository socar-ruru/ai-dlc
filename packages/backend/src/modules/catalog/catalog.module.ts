import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { CategoryTranslation } from './entities/category-translation.entity';
import { Menu } from './entities/menu.entity';
import { MenuTranslation } from './entities/menu-translation.entity';
import { MenuAllergy } from './entities/menu-allergy.entity';
import { MenuIngredient } from './entities/menu-ingredient.entity';
import { PetOption } from './entities/pet-option.entity';
import { StoreNotice } from './entities/store-notice.entity';
import { CatalogService } from './catalog.service';
import { CatalogController } from './catalog.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Category,
      CategoryTranslation,
      Menu,
      MenuTranslation,
      MenuAllergy,
      MenuIngredient,
      PetOption,
      StoreNotice,
    ]),
  ],
  controllers: [CatalogController],
  providers: [CatalogService],
  exports: [CatalogService], // U3(Ordering)이 메뉴/가격/품절 조회에 사용
})
export class CatalogModule {}
