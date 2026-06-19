import { createHmac, timingSafeEqual } from 'crypto';
import { Injectable, Logger } from '@nestjs/common';
import type { QrTokenPayload, QrVerifyResult } from '@cto/shared';

/**
 * TokenService — QR 토큰 생성/검증.
 * 페이로드: { storeId, tableNo, sig }
 * 서명: HMAC-SHA256(storeId:tableNo, QR_TOKEN_SECRET)
 * 직렬화: base64url(JSON.stringify(payload))
 *
 * ⚙️PBT 대상:
 *  - PBT-02: encode → decode round-trip 보장
 *  - PBT-03: verify invariant (서명 변조 시 valid=false)
 *  - PBT-07: 페이로드 생성기(arbitrary)
 */
@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);

  private get secret(): string {
    const s = process.env['QR_TOKEN_SECRET'];
    if (!s) {
      this.logger.warn('QR_TOKEN_SECRET이 설정되지 않음 — 개발용 fallback 사용');
      return 'dev-secret';
    }
    return s;
  }

  /** QR 토큰 인코딩. storeId + tableNo → base64url 문자열. */
  encode(storeId: string, tableNo: string): string {
    const sig = this.sign(storeId, tableNo);
    const payload: QrTokenPayload = { storeId, tableNo, sig };
    const json = JSON.stringify(payload);
    return Buffer.from(json, 'utf8').toString('base64url');
  }

  /**
   * QR 토큰 디코딩. base64url → QrTokenPayload.
   * 파싱 실패 시 null 반환.
   */
  decode(token: string): QrTokenPayload | null {
    try {
      const json = Buffer.from(token, 'base64url').toString('utf8');
      const parsed = JSON.parse(json) as unknown;
      if (!isQrTokenPayload(parsed)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  /**
   * QR 토큰 검증. 서명 타이밍 세이프 비교.
   * 결과: { valid: true, storeId, tableNo } | { valid: false, reason }
   */
  verify(token: string): QrVerifyResult {
    const payload = this.decode(token);
    if (!payload) {
      return { valid: false, reason: 'token_parse_failed' };
    }
    const expected = this.sign(payload.storeId, payload.tableNo);
    if (!safeEqual(payload.sig, expected)) {
      return { valid: false, reason: 'signature_mismatch' };
    }
    return { valid: true, storeId: payload.storeId, tableNo: payload.tableNo };
  }

  private sign(storeId: string, tableNo: string): string {
    return createHmac('sha256', this.secret)
      .update(`${storeId}:${tableNo}`)
      .digest('hex');
  }
}

/** 타이밍-안전 문자열 비교 (timing attack 방지). */
function safeEqual(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    if (bufA.length !== bufB.length) return false;
    return timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

/** 런타임 타입 가드: QrTokenPayload 구조 검증. */
function isQrTokenPayload(v: unknown): v is QrTokenPayload {
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof (v as Record<string, unknown>)['storeId'] === 'string' &&
    typeof (v as Record<string, unknown>)['tableNo'] === 'string' &&
    typeof (v as Record<string, unknown>)['sig'] === 'string'
  );
}
