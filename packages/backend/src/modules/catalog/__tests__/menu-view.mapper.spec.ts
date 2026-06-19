import fc from 'fast-check';
import { Category } from '../entities/category.entity';
import { CategoryTranslation } from '../entities/category-translation.entity';
import { Menu } from '../entities/menu.entity';
import {
  byDisplayOrder,
  isVisibleMenu,
  toCategoryViews,
  toMenuView,
} from '../menu-view.mapper';
import { menuArb } from './arbitraries';

describe('menu-view.mapper (PBT + 예시)', () => {
  // PBT-02 round-trip: MenuView 직렬화 ↔ 역직렬화
  it('MenuView 는 JSON round-trip 후 동일하다', () => {
    fc.assert(
      fc.property(menuArb(), fc.constantFrom('ko', 'en', 'ja', 'zh') as fc.Arbitrary<'ko' | 'en' | 'ja' | 'zh'>, (menu, lang) => {
        const view = toMenuView(menu, lang);
        const roundTrip = JSON.parse(JSON.stringify(view));
        expect(roundTrip).toEqual(view);
      }),
    );
  });

  // PBT-03 invariant: 정렬 단조성
  it('toCategoryViews 결과의 메뉴는 displayOrder 비감소로 정렬된다', () => {
    fc.assert(
      fc.property(fc.array(menuArb(), { minLength: 1, maxLength: 12 }), (menus) => {
        const categoryId = menus[0].categoryId;
        const unified = menus.map((m) => Object.assign(new Menu(), m, { categoryId }));
        const category = Object.assign(new Category(), {
          id: categoryId,
          storeId: 'store-1',
          code: 'c',
          displayOrder: 0,
          isActive: true,
          translations: [Object.assign(new CategoryTranslation(), { lang: 'ko', name: 'cat' })],
        });
        const byCat = new Map([[categoryId, unified]]);
        const [view] = toCategoryViews([category], byCat, 'ko');
        const orders = view.menus.map((mv) => unified.find((u) => u.id === mv.id)!.displayOrder);
        for (let i = 1; i < orders.length; i++) {
          expect(orders[i]).toBeGreaterThanOrEqual(orders[i - 1]);
        }
      }),
    );
  });

  // PBT-03 invariant: 노출 필터 — 숨김/삭제 메뉴는 절대 노출되지 않는다
  it('isVisible=false 또는 isDeleted=true 메뉴는 노출되지 않는다', () => {
    fc.assert(
      fc.property(fc.array(menuArb(), { minLength: 1, maxLength: 12 }), (menus) => {
        const categoryId = menus[0].categoryId;
        const unified = menus.map((m) => Object.assign(new Menu(), m, { categoryId }));
        const category = Object.assign(new Category(), {
          id: categoryId,
          storeId: 'store-1',
          code: 'c',
          displayOrder: 0,
          isActive: true,
          translations: [Object.assign(new CategoryTranslation(), { lang: 'ko', name: 'cat' })],
        });
        const byCat = new Map([[categoryId, unified]]);
        const [view] = toCategoryViews([category], byCat, 'ko');
        const shownIds = new Set(view.menus.map((mv) => mv.id));
        for (const m of unified) {
          if (!isVisibleMenu(m)) {
            expect(shownIds.has(m.id)).toBe(false);
          }
        }
      }),
    );
  });

  // 예시(PBT-10): 품절 메뉴는 노출되되 isSoldOut=true
  it('예시: 품절 메뉴는 노출되며 isSoldOut=true', () => {
    const menu = Object.assign(new Menu(), {
      id: 'm1',
      categoryId: 'c1',
      storeId: 'store-1',
      price: 9000,
      spiciness: 0,
      recommendedServings: null,
      displayOrder: 0,
      isVegan: false,
      isHalal: false,
      isAlcoholFree: true,
      containsPork: false,
      isVisible: true,
      isSoldOut: true,
      isDeleted: false,
      imageUrl: null,
      translations: [Object.assign(new (require('../entities/menu-translation.entity').MenuTranslation)(), { lang: 'ko', name: '품절메뉴', description: null, howToEat: null })],
      allergies: [],
      ingredients: [],
    });
    const view = toMenuView(menu, 'ko');
    expect(view.isSoldOut).toBe(true);
    expect(view.name).toBe('품절메뉴');
  });

  it('byDisplayOrder 는 오름차순 비교자', () => {
    expect(byDisplayOrder({ displayOrder: 1 }, { displayOrder: 2 })).toBeLessThan(0);
  });
});
