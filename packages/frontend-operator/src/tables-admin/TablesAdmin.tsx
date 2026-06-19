import { useEffect, useState } from 'react';
import type { TableRegisteredView } from '@cto/shared';
import { createTable, fetchTables } from './tables-admin.api';
import { QRViewer } from './QRViewer';

interface Props {
  storeId: string;
}

/**
 * TablesAdmin — 테이블 등록 및 QR 관리 화면.
 * US-M4: 테이블 번호 등록 → QR 자동 생성/표시.
 */
export function TablesAdmin({ storeId }: Props): JSX.Element {
  const [tables, setTables] = useState<TableRegisteredView[]>([]);
  const [tableNo, setTableNo] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [selectedQr, setSelectedQr] = useState<TableRegisteredView | null>(null);

  async function reload(): Promise<void> {
    const raw = await fetchTables(storeId);
    // 목록에는 qrToken이 없으므로 QR 뷰어는 클릭 시 개별 조회
    setTables(raw as TableRegisteredView[]);
  }

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId]);

  async function handleCreate(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    const trimmed = tableNo.trim();
    if (!trimmed) {
      setMessage('테이블 번호를 입력해 주세요');
      return;
    }
    try {
      const created = await createTable(storeId, trimmed);
      setMessage(`테이블 ${created.tableNo} 등록 완료`);
      setTableNo('');
      setSelectedQr(created);
      await reload();
    } catch (err) {
      setMessage(`등록 실패: ${(err as Error).message}`);
    }
  }

  return (
    <section className="tables-admin" data-testid="tables-admin">
      <h2>테이블 관리</h2>

      <form onSubmit={handleCreate} className="tables-admin__form" data-testid="table-register-form">
        <label htmlFor="tableNo">테이블 번호</label>
        <input
          id="tableNo"
          data-testid="table-no-input"
          type="text"
          value={tableNo}
          onChange={(e) => setTableNo(e.target.value)}
          placeholder="예: 1, A-1, 테라스-2"
          maxLength={50}
        />
        <button type="submit" data-testid="table-register-btn">
          등록 및 QR 생성
        </button>
      </form>

      {message && (
        <p data-testid="tables-admin-message" role={message.startsWith('등록 실패') ? 'alert' : undefined}>
          {message}
        </p>
      )}

      {selectedQr && (
        <div data-testid="qr-viewer-section">
          <QRViewer table={selectedQr} onClose={() => setSelectedQr(null)} />
        </div>
      )}

      <h3>등록된 테이블</h3>
      <ul className="tables-admin__list" data-testid="tables-list">
        {tables.map((t) => (
          <li key={t.id} data-testid="tables-list-item">
            <span>테이블 {t.tableNo}</span>
            <button
              data-testid={`table-qr-btn-${t.tableNo}`}
              onClick={() => setSelectedQr(t)}
            >
              QR 보기
            </button>
          </li>
        ))}
        {tables.length === 0 && (
          <li data-testid="tables-empty">등록된 테이블이 없습니다</li>
        )}
      </ul>
    </section>
  );
}
