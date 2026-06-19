/**
 * U1 Catalog & Menu 시드 스크립트 (더미/시드 데이터 프로토타입).
 * 실행: yarn seed  (DB 연결 환경변수 필요)
 *
 * 샘플 매장(store-1) 카테고리/메뉴/다국어/알러지/펫옵션/매장안내 생성.
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Category } from '../packages/backend/src/modules/catalog/entities/category.entity';
import { CategoryTranslation } from '../packages/backend/src/modules/catalog/entities/category-translation.entity';
import { Menu } from '../packages/backend/src/modules/catalog/entities/menu.entity';
import { MenuTranslation } from '../packages/backend/src/modules/catalog/entities/menu-translation.entity';
import { MenuAllergy } from '../packages/backend/src/modules/catalog/entities/menu-allergy.entity';
import { MenuIngredient } from '../packages/backend/src/modules/catalog/entities/menu-ingredient.entity';
import { PetOption } from '../packages/backend/src/modules/catalog/entities/pet-option.entity';
import { StoreNotice } from '../packages/backend/src/modules/catalog/entities/store-notice.entity';

const STORE = 'store-1';

async function run(): Promise<void> {
  const ds = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    username: process.env.DB_USER ?? 'cto',
    password: process.env.DB_PASSWORD ?? 'cto_pw',
    database: process.env.DB_NAME ?? 'context_table_order',
    entities: [
      Category,
      CategoryTranslation,
      Menu,
      MenuTranslation,
      MenuAllergy,
      MenuIngredient,
      PetOption,
      StoreNotice,
    ],
    synchronize: true,
  });
  await ds.initialize();

  const catRepo = ds.getRepository(Category);
  const menuRepo = ds.getRepository(Menu);

  const mains = await catRepo.save(
    Object.assign(new Category(), {
      storeId: STORE,
      code: 'main',
      displayOrder: 0,
      isActive: true,
      translations: [
        t(CategoryTranslation, { lang: 'ko', name: '메인' }),
        t(CategoryTranslation, { lang: 'en', name: 'Main' }),
      ],
    }),
  );
  const drinks = await catRepo.save(
    Object.assign(new Category(), {
      storeId: STORE,
      code: 'drink',
      displayOrder: 1,
      isActive: true,
      translations: [
        t(CategoryTranslation, { lang: 'ko', name: '음료' }),
        t(CategoryTranslation, { lang: 'en', name: 'Drinks' }),
      ],
    }),
  );

  await menuRepo.save(
    Object.assign(new Menu(), {
      storeId: STORE,
      categoryId: mains.id,
      price: 13000,
      spiciness: 1,
      recommendedServings: 2,
      displayOrder: 0,
      isVegan: false,
      isHalal: false,
      isAlcoholFree: true,
      containsPork: true,
      isVisible: true,
      isSoldOut: false,
      isDeleted: false,
      imageUrl: null,
      translations: [
        t(MenuTranslation, { lang: 'ko', name: '제육볶음', description: '매콤한 돼지고기 볶음', howToEat: '밥과 함께 드세요' }),
        t(MenuTranslation, { lang: 'en', name: 'Spicy Pork', description: 'Stir-fried pork', howToEat: 'Eat with rice' }),
      ],
      allergies: [t(MenuAllergy, { allergyCode: 'SOY' }), t(MenuAllergy, { allergyCode: 'WHEAT' })],
      ingredients: [t(MenuIngredient, { lang: 'ko', text: '돼지고기' }), t(MenuIngredient, { lang: 'en', text: 'Pork' })],
    }),
  );

  await menuRepo.save(
    Object.assign(new Menu(), {
      storeId: STORE,
      categoryId: drinks.id,
      price: 3000,
      spiciness: 0,
      recommendedServings: null,
      displayOrder: 0,
      isVegan: true,
      isHalal: true,
      isAlcoholFree: true,
      containsPork: false,
      isVisible: true,
      isSoldOut: false,
      isDeleted: false,
      imageUrl: null,
      translations: [
        t(MenuTranslation, { lang: 'ko', name: '식혜', description: '전통 음료', howToEat: null }),
        t(MenuTranslation, { lang: 'en', name: 'Sikhye', description: 'Traditional drink', howToEat: null }),
      ],
      allergies: [],
      ingredients: [],
    }),
  );

  await ds.getRepository(PetOption).save(
    Object.assign(new PetOption(), { storeId: STORE, type: 'WATER_BOWL', isEnabled: true, label: '물그릇 제공' }),
  );
  await ds.getRepository(StoreNotice).save(
    Object.assign(new StoreNotice(), {
      storeId: STORE,
      category: 'PET',
      content: '반려동물은 케이지 또는 무릎 위에서 동반 가능합니다.',
      isActive: true,
    }),
  );

  // eslint-disable-next-line no-console
  console.log('Seed completed for', STORE);
  await ds.destroy();
}

// 작은 헬퍼: 엔티티 인스턴스 생성
function t<T>(Ctor: new () => T, props: Partial<T>): T {
  return Object.assign(new Ctor(), props);
}

run().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});
