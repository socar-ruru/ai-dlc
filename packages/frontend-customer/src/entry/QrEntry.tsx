import { useEffect, useState } from 'react';
import type { QrEntryParams } from '@cto/shared';

interface Props {
  /** QR Entry 성공 시 메뉴 화면으로 전환. */
  onSuccess: (params: QrEntryParams) => void;
  /** 검증 실패 시 호출. */
  onError: (reason: string) => void;
}

/**
 * QrEntry — QR/NFC 진입 처리 컴포넌트.
 * US-C1: URL 쿼리에서 token을 파싱 → 서버 검증 → 성공 시 메뉴 화면 전환.
 * 실패 시 접근 거부 안내 표시.
 */
export function QrEntry({ onSuccess, onError }: Props): JSX.Element {
  const [status, setStatus] = useState<'verifying' | 'invalid' | 'error'>('verifying');
  const [reason, setReason] = useState<string>('');

  useEffect(() => {
    void (async () => {
      const params = parseQrParams(window.location.search);
      if (!params) {
        const msg = 'QR 코드 파라미터를 찾을 수 없습니다';
        setStatus('invalid');
        setReason(msg);
        onError(msg);
        return;
      }

      try {
        const result = await verifyToken(params.token);
        if (result.valid) {
          onSuccess({ storeId: result.storeId, tableNo: result.tableNo, token: params.token });
        } else {
          const msg = `유효하지 않은 QR 코드입니다 (${result.reason})`;
          setStatus('invalid');
          setReason(msg);
          onError(msg);
        }
      } catch (e) {
        const msg = `QR 검증 중 오류가 발생했습니다: ${(e as Error).message}`;
        setStatus('error');
        setReason(msg);
        onError(msg);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (status === 'verifying') {
    return (
      <div data-testid="qr-entry-loading" className="qr-entry qr-entry--loading">
        <p>QR 코드를 확인하는 중…</p>
      </div>
    );
  }

  return (
    <div data-testid="qr-entry-error" className="qr-entry qr-entry--error" role="alert">
      <h2>접근할 수 없습니다</h2>
      <p>{reason}</p>
      <p>유효한 QR 코드로 다시 시도해 주세요.</p>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────
// 내부 유틸
// ──────────────────────────────────────────────────────────────────────

/** URL 쿼리에서 QR 진입 파라미터 파싱. */
export function parseQrParams(search: string): { token: string } | null {
  const params = new URLSearchParams(search);
  const token = params.get('token');
  if (!token) return null;
  return { token };
}

/** 서버 QR 토큰 검증 API 호출. */
async function verifyToken(
  token: string,
): Promise<{ valid: true; storeId: string; tableNo: string } | { valid: false; reason: string }> {
  const res = await fetch('/api/qr/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  if (!res.ok) throw new Error(`verify failed: ${res.status}`);
  return res.json();
}
