import { useEffect, useState } from 'react';
import type { CategoryView, Lang } from '@cto/shared';
import { fetchMenu } from '../api';
import { MenuCard } from './MenuCard';

interface Props {
  storeId: string;
  lang: Lang;
}

/** US-C3: 맞춤 메뉴판 조회/탐색. 접근성 모드는 상위 Provider(U2)에서 클래스 주입. */
export function MenuBrowse({ storeId, lang }: Props): JSX.Element {
  const [categories, setCategories] = useState<CategoryView[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchMenu(storeId, lang)
      .then((data) => {
        if (!active) return;
        setCategories(data);
        setSelected(data[0]?.id ?? null);
        setError(null);
      })
      .catch((e: Error) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [storeId, lang]);

  if (loading) return <p>메뉴를 불러오는 중…</p>;
  if (error) return <p role="alert">메뉴를 불러오지 못했습니다: {error}</p>;

  const current = categories.find((c) => c.id === selected) ?? categories[0];

  return (
    <div className="menu-browse">
      <nav className="category-nav" aria-label="카테고리">
        {categories.map((c) => (
          <button
            key={c.id}
            data-testid="category-nav-item"
            className={c.id === current?.id ? 'is-active' : ''}
            onClick={() => setSelected(c.id)}
          >
            {c.name}
          </button>
        ))}
      </nav>

      <section className="menu-list" data-testid="menu-list">
        {current?.menus.map((m) => (
          <MenuCard key={m.id} menu={m} />
        ))}
      </section>
    </div>
  );
}
