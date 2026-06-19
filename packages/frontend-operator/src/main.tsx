import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MenuAdmin } from './catalog-admin/MenuAdmin';
import { TablesAdmin } from './tables-admin/TablesAdmin';

// ──────────────────────────────────────────────────────────────────────
// 운영자 콘솔 탭 구성:
//   - 메뉴 관리 (MenuAdmin): 카탈로그 CRUD
//   - 테이블 관리 (TablesAdmin): 테이블 등록 및 QR 생성 (U4a)
// ResponseGuidePanel 은 TablesAdmin 내부 세션 상세에서 sessionId prop으로 마운트.
// ──────────────────────────────────────────────────────────────────────
const params = new URLSearchParams(window.location.search);
const storeId = params.get('storeId') ?? 'store-1';

type Tab = 'menu' | 'tables';

function App(): JSX.Element {
  const [tab, setTab] = useState<Tab>('menu');

  return (
    <main className="console">
      <h1>운영자 콘솔</h1>

      <nav className="console__tabs" aria-label="운영자 메뉴">
        <button
          type="button"
          aria-selected={tab === 'menu'}
          data-testid="tab-menu"
          onClick={() => setTab('menu')}
        >
          메뉴 관리
        </button>
        <button
          type="button"
          aria-selected={tab === 'tables'}
          data-testid="tab-tables"
          onClick={() => setTab('tables')}
        >
          테이블 관리
        </button>
      </nav>

      {tab === 'menu' && <MenuAdmin storeId={storeId} />}
      {tab === 'tables' && <TablesAdmin storeId={storeId} />}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
