import { useState } from 'react';
import type { MenuCreateInput } from '@cto/shared';

interface Props {
  onSubmit: (input: MenuCreateInput) => Promise<void> | void;
}

/** US-M1: 메뉴 등록 폼 (ko 필수, 가격>0 클라이언트 검증 + 서버 권위 검증). */
export function MenuForm({ onSubmit }: Props): JSX.Element {
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState(0);
  const [nameKo, setNameKo] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  function validate(): string[] {
    const e: string[] = [];
    if (!categoryId) e.push('카테고리는 필수입니다');
    if (!nameKo.trim()) e.push('한국어 메뉴명은 필수입니다');
    if (!(price > 0)) e.push('가격은 0보다 커야 합니다');
    return e;
  }

  async function handleSubmit(ev: React.FormEvent): Promise<void> {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (e.length > 0) return;
    const translations = [{ lang: 'ko' as const, name: nameKo }];
    if (nameEn.trim()) translations.push({ lang: 'en' as const, name: nameEn });
    await onSubmit({ categoryId, price, translations });
  }

  return (
    <form onSubmit={handleSubmit} data-testid="menu-form">
      <label>
        카테고리 ID
        <input data-testid="menu-form-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} />
      </label>
      <label>
        가격
        <input
          data-testid="menu-form-price"
          type="number"
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
        />
      </label>
      <label>
        메뉴명 (한국어)
        <input data-testid="menu-form-name-ko" value={nameKo} onChange={(e) => setNameKo(e.target.value)} />
      </label>
      <label>
        메뉴명 (English)
        <input data-testid="menu-form-name-en" value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
      </label>

      {errors.length > 0 && (
        <ul role="alert" data-testid="menu-form-errors">
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      )}

      <button type="submit" data-testid="menu-form-submit">
        메뉴 등록
      </button>
    </form>
  );
}
