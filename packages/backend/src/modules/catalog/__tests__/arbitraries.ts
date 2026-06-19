import fc from 'fast-check';
import { ALLERGY_CODES, LANGS } from '@cto/shared';
import { Menu } from '../entities/menu.entity';
import { MenuTranslation } from '../entities/menu-translation.entity';
import { MenuAllergy } from '../entities/menu-allergy.entity';
import { MenuIngredient } from '../entities/menu-ingredient.entity';

/** 도메인 생성기 (PBT-07): 비즈니스 제약을 준수하는 입력 생성. */

export const langArb = fc.constantFrom(...LANGS);
export const allergyArb = fc.constantFrom(...ALLERGY_CODES);

export const translationArb = (): fc.Arbitrary<MenuTranslation> =>
  fc.record({
    lang: langArb,
    name: fc.string({ minLength: 1, maxLength: 30 }),
    description: fc.option(fc.string({ maxLength: 50 }), { nil: null }),
    howToEat: fc.option(fc.string({ maxLength: 50 }), { nil: null }),
  }).map((r) => Object.assign(new MenuTranslation(), r));

/** lang 중복 없는 번역 배열(고유 제약 반영), ko 보장 옵션. */
export const translationsArb = (ensureKo: boolean): fc.Arbitrary<MenuTranslation[]> =>
  fc
    .uniqueArray(translationArb(), {
      minLength: 1,
      maxLength: LANGS.length,
      selector: (t) => t.lang,
    })
    .map((arr) => {
      if (ensureKo && !arr.some((t) => t.lang === 'ko')) {
        arr.push(Object.assign(new MenuTranslation(), { lang: 'ko', name: 'ko-name', description: null, howToEat: null }));
      }
      return arr;
    });

export const menuArb = (opts?: { ensureKo?: boolean }): fc.Arbitrary<Menu> =>
  fc
    .record({
      id: fc.uuid(),
      categoryId: fc.uuid(),
      price: fc.integer({ min: 1, max: 1_000_000 }),
      spiciness: fc.integer({ min: 0, max: 5 }),
      recommendedServings: fc.option(fc.integer({ min: 1, max: 10 }), { nil: null }),
      displayOrder: fc.integer({ min: 0, max: 100 }),
      isVegan: fc.boolean(),
      isHalal: fc.boolean(),
      isAlcoholFree: fc.boolean(),
      containsPork: fc.boolean(),
      isVisible: fc.boolean(),
      isSoldOut: fc.boolean(),
      isDeleted: fc.boolean(),
      imageUrl: fc.option(fc.webUrl(), { nil: null }),
      translations: translationsArb(opts?.ensureKo ?? true),
      allergies: fc
        .uniqueArray(allergyArb, { maxLength: ALLERGY_CODES.length })
        .map((codes) => codes.map((c) => Object.assign(new MenuAllergy(), { allergyCode: c }))),
      ingredients: fc
        .array(fc.record({ lang: langArb, text: fc.string({ minLength: 1, maxLength: 20 }) }), {
          maxLength: 5,
        })
        .map((arr) => arr.map((i) => Object.assign(new MenuIngredient(), i))),
    })
    .map((r) => Object.assign(new Menu(), r, { storeId: 'store-1' }));
