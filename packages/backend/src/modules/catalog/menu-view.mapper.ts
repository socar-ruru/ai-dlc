import { CategoryView, Lang, MenuView } from '@cto/shared';
import { Category } from './entities/category.entity';
import { Menu } from './entities/menu.entity';
import { resolveLocalizedTexts, resolveTranslation } from './menu-localizer';

/**
 * 엔티티 → 고객 뷰(MenuView) 매핑 (현지화 + fallback).
 * 순수 함수: 동일 입력 → 동일 출력 (round-trip/invariant PBT 대상).
 */
export function toMenuView(menu: Menu, lang: Lang): MenuView {
  const t = resolveTranslation(menu.translations ?? [], lang);
  return {
    id: menu.id,
    categoryId: menu.categoryId,
    name: t?.name ?? '',
    description: t?.description ?? null,
    howToEat: t?.howToEat ?? null,
    price: menu.price,
    imageUrl: menu.imageUrl,
    spiciness: menu.spiciness,
    recommendedServings: menu.recommendedServings,
    ingredients: resolveLocalizedTexts(menu.ingredients ?? [], lang),
    allergies: (menu.allergies ?? []).map((a) => a.allergyCode),
    diet: {
      isVegan: menu.isVegan,
      isHalal: menu.isHalal,
      isAlcoholFree: menu.isAlcoholFree,
      containsPork: menu.containsPork,
    },
    isSoldOut: menu.isSoldOut,
  };
}

/** 노출 필터(BR-6) + 정렬(BR-9) 후 카테고리 트리로 변환. */
export function toCategoryViews(categories: Category[], menusByCategory: Map<string, Menu[]>, lang: Lang): CategoryView[] {
  return [...categories]
    .filter((c) => c.isActive)
    .sort(byDisplayOrder)
    .map((c) => {
      const tc = resolveTranslation(c.translations ?? [], lang);
      const menus = (menusByCategory.get(c.id) ?? [])
        .filter(isVisibleMenu)
        .sort(byDisplayOrder)
        .map((m) => toMenuView(m, lang));
      return {
        id: c.id,
        name: tc?.name ?? '',
        displayOrder: c.displayOrder,
        menus,
      };
    });
}

/** BR-6: 고객 노출 조건. */
export function isVisibleMenu(menu: Menu): boolean {
  return menu.isVisible && !menu.isDeleted;
}

/** BR-9: displayOrder 오름차순(동률 시 안정 정렬 유지). */
export function byDisplayOrder(a: { displayOrder: number }, b: { displayOrder: number }): number {
  return a.displayOrder - b.displayOrder;
}
