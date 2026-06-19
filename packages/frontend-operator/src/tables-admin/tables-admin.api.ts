import type { TableRegisteredView } from '@cto/shared';

const BASE = '/api';

/**
 * 테이블 등록 + QR 생성. US-M4.
 */
export async function createTable(
  storeId: string,
  tableNo: string,
): Promise<TableRegisteredView> {
  const res = await fetch(`${BASE}/admin/tables?storeId=${encodeURIComponent(storeId)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tableNo }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as { message?: string };
    throw new Error(body.message ?? `등록 실패: ${res.status}`);
  }
  return res.json();
}

/**
 * 테이블 목록 조회.
 */
export async function fetchTables(storeId: string): Promise<Omit<TableRegisteredView, 'qrToken' | 'qrDataUrl'>[]> {
  const res = await fetch(`${BASE}/admin/tables?storeId=${encodeURIComponent(storeId)}`);
  if (!res.ok) throw new Error(`테이블 조회 실패: ${res.status}`);
  return res.json();
}

/**
 * 테이블 QR 재발급 (tableId 기준).
 */
export async function fetchTableQr(tableId: string): Promise<TableRegisteredView> {
  const res = await fetch(`${BASE}/admin/tables/${encodeURIComponent(tableId)}/qr`);
  if (!res.ok) throw new Error(`QR 조회 실패: ${res.status}`);
  return res.json();
}
