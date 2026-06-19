import { render, screen } from '@testing-library/react';
import type { MenuView } from '@cto/shared';
import { MenuCard } from './MenuCard';

function makeMenu(overrides: Partial<MenuView> = {}): MenuView {
  return {
    id: 'm1',
    categoryId: 'c1',
    name: '불고기',
    description: '달콤한 한식',
    howToEat: '쌈에 싸서 드세요',
    price: 12000,
    imageUrl: null,
    spiciness: 2,
    recommendedServings: 2,
    ingredients: ['소고기', '간장'],
    allergies: ['SOY', 'WHEAT'],
    diet: { isVegan: false, isHalal: false, isAlcoholFree: true, containsPork: false },
    isSoldOut: false,
    ...overrides,
  };
}

describe('MenuCard', () => {
  it('메뉴명/가격/알러지/식이 배지를 표시한다', () => {
    render(<MenuCard menu={makeMenu()} />);
    expect(screen.getByText('불고기')).toBeInTheDocument();
    expect(screen.getByText('12,000원')).toBeInTheDocument();
    expect(screen.getByTestId('menu-allergies')).toBeInTheDocument();
    expect(screen.getByText('무알콜')).toBeInTheDocument();
  });

  it('품절 메뉴는 품절 표시와 aria-disabled 가 적용된다', () => {
    render(<MenuCard menu={makeMenu({ isSoldOut: true })} />);
    expect(screen.getByTestId('menu-soldout')).toBeInTheDocument();
    expect(screen.getByTestId('menu-card')).toHaveAttribute('aria-disabled', 'true');
  });
});
