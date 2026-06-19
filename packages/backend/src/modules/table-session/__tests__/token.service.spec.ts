import fc from 'fast-check';
import { TokenService } from '../token.service';
import { qrPayloadArb, storeIdArb, tableNoArb } from './arbitraries';

/** 테스트 환경용 시크릿 주입. */
function makeService(secret = 'test-secret-value'): TokenService {
  process.env['QR_TOKEN_SECRET'] = secret;
  return new TokenService();
}

// ──────────────────────────────────────────────────────────────────────
// 예시 기반 테스트 (기본 동작 확인)
// ──────────────────────────────────────────────────────────────────────

describe('TokenService (예시 기반)', () => {
  const svc = makeService();

  it('encode → decode → verify가 원본 값을 반환한다', () => {
    const token = svc.encode('store-1', 'A1');
    const decoded = svc.decode(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.storeId).toBe('store-1');
    expect(decoded?.tableNo).toBe('A1');

    const result = svc.verify(token);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.storeId).toBe('store-1');
      expect(result.tableNo).toBe('A1');
    }
  });

  it('잘못된 base64 토큰은 decode에서 null을 반환한다', () => {
    expect(svc.decode('not-valid-base64!!!')).toBeNull();
  });

  it('변조된 토큰은 verify에서 valid=false를 반환한다', () => {
    const token = svc.encode('store-1', 'A1');
    // 토큰의 일부 문자를 변경하여 서명 손상
    const tampered = token.slice(0, -4) + 'ZZZZ';
    const result = svc.verify(tampered);
    expect(result.valid).toBe(false);
  });

  it('다른 시크릿으로 생성한 토큰은 원본 시크릿에서 invalid이다', () => {
    const svc2 = makeService('another-secret');
    const token = svc2.encode('store-1', 'A1');
    const result = svc.verify(token);
    expect(result.valid).toBe(false);
  });

  it('빈 문자열은 decode에서 null을 반환한다', () => {
    expect(svc.decode('')).toBeNull();
  });
});

// ──────────────────────────────────────────────────────────────────────
// PBT-02: encode → decode round-trip
// ──────────────────────────────────────────────────────────────────────

describe('TokenService PBT-02: encode → decode round-trip', () => {
  const svc = makeService();

  it('임의의 storeId + tableNo 쌍에 대해 encode→decode는 원본을 복원한다', () => {
    fc.assert(
      fc.property(qrPayloadArb, ({ storeId, tableNo }) => {
        const token = svc.encode(storeId, tableNo);
        const decoded = svc.decode(token);

        expect(decoded).not.toBeNull();
        expect(decoded?.storeId).toBe(storeId);
        expect(decoded?.tableNo).toBe(tableNo);
      }),
      { numRuns: 100, seed: 42 },
    );
  });
});

// ──────────────────────────────────────────────────────────────────────
// PBT-03: verify invariant — 서명 불변식
// ──────────────────────────────────────────────────────────────────────

describe('TokenService PBT-03: verify invariant', () => {
  const svc = makeService();

  it('정상 encode 토큰은 항상 valid=true이다', () => {
    fc.assert(
      fc.property(storeIdArb, tableNoArb, (storeId, tableNo) => {
        const token = svc.encode(storeId, tableNo);
        const result = svc.verify(token);
        expect(result.valid).toBe(true);
      }),
      { numRuns: 100, seed: 42 },
    );
  });

  it('토큰의 마지막 4자를 변조하면 valid=false이다 (tampering invariant)', () => {
    fc.assert(
      fc.property(storeIdArb, tableNoArb, (storeId, tableNo) => {
        const token = svc.encode(storeId, tableNo);
        if (token.length < 8) return; // 너무 짧으면 스킵
        const tampered = token.slice(0, -4) + 'ZZZZ';
        if (tampered === token) return; // 우연히 같으면 스킵
        const result = svc.verify(tampered);
        expect(result.valid).toBe(false);
      }),
      { numRuns: 100, seed: 42 },
    );
  });

  it('verify 성공 시 storeId/tableNo는 원본과 일치한다 (결정성)', () => {
    fc.assert(
      fc.property(storeIdArb, tableNoArb, (storeId, tableNo) => {
        const token = svc.encode(storeId, tableNo);
        const result = svc.verify(token);
        if (!result.valid) return;
        expect(result.storeId).toBe(storeId);
        expect(result.tableNo).toBe(tableNo);
      }),
      { numRuns: 100, seed: 42 },
    );
  });

  /**
   * PBT-08 (seed/shrink): fc.assert에 seed를 고정해 재현 가능한 실패 케이스를 보장.
   * seed=42는 프로젝트 표준 시드값.
   */
  it('[PBT-08 seed] 고정 시드로 재현 가능한 round-trip', () => {
    fc.assert(
      fc.property(qrPayloadArb, ({ storeId, tableNo }) => {
        const token = svc.encode(storeId, tableNo);
        return svc.verify(token).valid === true;
      }),
      { numRuns: 200, seed: 12345 },
    );
  });
});
