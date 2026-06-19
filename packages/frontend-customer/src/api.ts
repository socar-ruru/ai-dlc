import type { CategoryView, CustomerContextInput, CustomerContextView, Lang, ResponseGuide } from '@cto/shared';

const BASE = '/api';

export async function fetchMenu(storeId: string, lang: Lang): Promise<CategoryView[]> {
  const res = await fetch(`${BASE}/menu?storeId=${encodeURIComponent(storeId)}&lang=${lang}`);
  if (!res.ok) throw new Error(`menu fetch failed: ${res.status}`);
  return res.json();
}

/** US-C2: 온보딩 컨텍스트 생성. */
export async function createContext(input: CustomerContextInput): Promise<CustomerContextView> {
  const res = await fetch(`${BASE}/context`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`context create failed: ${res.status}`);
  return res.json();
}

/** US-C2: 온보딩 설정 변경. */
export async function updateContext(
  contextId: string,
  input: CustomerContextInput,
): Promise<CustomerContextView> {
  const res = await fetch(`${BASE}/context/${contextId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`context update failed: ${res.status}`);
  return res.json();
}

/** US-C2: 컨텍스트 조회. */
export async function getContext(contextId: string): Promise<CustomerContextView> {
  const res = await fetch(`${BASE}/context/${contextId}`);
  if (!res.ok) throw new Error(`context fetch failed: ${res.status}`);
  return res.json();
}

/** 운영자: 응대 가이드 조회. */
export async function fetchResponseGuide(params: {
  contextId?: string;
  sessionId?: string;
}): Promise<ResponseGuide | null> {
  const qs = new URLSearchParams();
  if (params.contextId) qs.set('contextId', params.contextId);
  if (params.sessionId) qs.set('sessionId', params.sessionId);
  const res = await fetch(`${BASE}/operator/response-guide?${qs}`);
  if (!res.ok) throw new Error(`response-guide fetch failed: ${res.status}`);
  return res.json();
}
