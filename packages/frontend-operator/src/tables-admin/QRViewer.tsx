import type { TableRegisteredView } from '@cto/shared';

interface Props {
  table: TableRegisteredView;
  onClose: () => void;
}

/**
 * QRViewer — QR 토큰/링크 표시 컴포넌트.
 * PoC: 실제 QR 이미지 생성 라이브러리(qrcode 등) 없이
 * 토큰 문자열과 진입 URL을 텍스트+링크로 노출.
 * 프로덕션에서는 qrDataUrl을 <img>에 직접 렌더링하거나
 * qrcode.js로 캔버스에 그리도록 확장.
 */
export function QRViewer({ table, onClose }: Props): JSX.Element {
  const entryUrl = `${window.location.origin}/customer?token=${encodeURIComponent(table.qrToken ?? '')}`;

  return (
    <div className="qr-viewer" data-testid="qr-viewer" role="dialog" aria-modal="true">
      <h3>테이블 {table.tableNo} QR</h3>

      <div className="qr-viewer__content">
        {/* PoC: QR 이미지 대신 진입 URL 표시. 실제 QR 이미지는 qrcode 라이브러리 연동 필요. */}
        <div className="qr-viewer__placeholder" data-testid="qr-placeholder">
          <p>QR 코드 (PoC)</p>
          <code data-testid="qr-token">{table.qrToken}</code>
        </div>

        <p className="qr-viewer__url">
          진입 URL:{' '}
          <a href={entryUrl} target="_blank" rel="noopener noreferrer" data-testid="qr-entry-url">
            {entryUrl}
          </a>
        </p>

        <p className="qr-viewer__meta">
          매장 ID: <code>{table.storeId}</code> / 테이블: <code>{table.tableNo}</code>
        </p>
      </div>

      <button onClick={onClose} data-testid="qr-viewer-close">
        닫기
      </button>
    </div>
  );
}
