import { useEffect, useState } from 'react';
import type { CategoryView, MenuCreateInput } from '@cto/shared';
import { createMenu, fetchMenu } from '../api';
import { MenuForm } from './MenuForm';

/** US-M1: 메뉴 관리 화면(목록 + 등록). 인증 없음(PoC). */
export function MenuAdmin({ storeId }: { storeId: string }): JSX.Element {
  const [categories, setCategories] = useState<CategoryView[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  async function reload(): Promise<void> {
    setCategories(await fetchMenu(storeId, 'ko'));
  }

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId]);

  async function handleCreate(input: MenuCreateInput): Promise<void> {
    try {
      await createMenu(storeId, input);
      setMessage('메뉴가 등록되었습니다');
      await reload();
    } catch (e) {
      setMessage(`등록 실패: ${(e as Error).message}`);
    }
  }

  return (
    <section className="menu-admin" data-testid="menu-admin">
      <h2>메뉴 관리</h2>
      {message && <p data-testid="menu-admin-message">{message}</p>}
      <MenuForm onSubmit={handleCreate} />
      <h3>등록된 메뉴</h3>
      {categories.map((c) => (
        <div key={c.id}>
          <h4>{c.name}</h4>
          <ul>
            {c.menus.map((m) => (
              <li key={m.id} data-testid="menu-admin-item">
                {m.name} — {m.price.toLocaleString()}원
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
