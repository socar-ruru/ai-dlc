import type { MenuView } from '@cto/shared';
import { ALLERGY_ICON } from './allergy-icons';

const SPICY = '🌶️';

export function MenuCard({ menu }: { menu: MenuView }): JSX.Element {
  return (
    <article className="menu-card" data-testid="menu-card" aria-disabled={menu.isSoldOut}>
      {menu.imageUrl && <img className="menu-card__img" src={menu.imageUrl} alt={menu.name} />}
      <div className="menu-card__body">
        <h3 className="menu-card__name">
          {menu.name}
          {menu.isSoldOut && <span className="menu-card__soldout" data-testid="menu-soldout"> (품절)</span>}
        </h3>
        <p className="menu-card__price">{menu.price.toLocaleString()}원</p>
        {menu.description && <p className="menu-card__desc">{menu.description}</p>}

        <div className="menu-card__meta">
          {menu.spiciness > 0 && <span data-testid="menu-spiciness">{SPICY.repeat(menu.spiciness)}</span>}
          {menu.recommendedServings && <span> 추천 {menu.recommendedServings}인</span>}
        </div>

        {menu.allergies.length > 0 && (
          <ul className="menu-card__allergies" data-testid="menu-allergies" aria-label="알러지 정보">
            {menu.allergies.map((code) => (
              <li key={code} title={ALLERGY_ICON[code].label}>
                {ALLERGY_ICON[code].icon} {ALLERGY_ICON[code].label}
              </li>
            ))}
          </ul>
        )}

        <div className="menu-card__diet" data-testid="menu-diet">
          {menu.diet.isVegan && <span className="badge">비건</span>}
          {menu.diet.isHalal && <span className="badge">할랄</span>}
          {menu.diet.isAlcoholFree && <span className="badge">무알콜</span>}
          {menu.diet.containsPork && <span className="badge">돼지고기 포함</span>}
        </div>

        {menu.howToEat && <p className="menu-card__howto">먹는 방법: {menu.howToEat}</p>}

        {menu.ingredients.length > 0 && (
          <p className="menu-card__ingredients">재료: {menu.ingredients.join(', ')}</p>
        )}
      </div>
    </article>
  );
}
