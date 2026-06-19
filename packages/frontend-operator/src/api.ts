import type {
  CategoryView,
  Lang,
  MenuCreateInput,
  ResponseGuide,
} from '@cto/shared';

const BASE = '/api';

export async function fetchMenu(storeId: string, lang: Lang = 'ko'): Promise<CategoryView[]> {
  const res = await fetch(`${BASE}/menu?storeId=${encodeURIComponent(storeId)}&lang=${lang}`);
  if (!res.ok) throw new Error(`menu fetch failed: ${res.status}`);
  return res.json();
}

export async function createMenu(storeId: string, input: MenuCreateInput): Promise<void> {
  const res = await fetch(`${BASE}/admin/menu?storeId=${encodeURIComponent(storeId)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `create failed: ${res.status}`);
  }
}

/** US-S3: 세션 기반 응대 가이드 조회. */
export async function fetchResponseGuide(sessionId: string): Promise<ResponseGuide | null> {
  const res = await fetch(`${BASE}/operator/response-guide?sessionId=${encodeURIComponent(sessionId)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`response-guide fetch failed: ${res.status}`);
  return res.json();
}
