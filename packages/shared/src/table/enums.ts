/** 테이블 세션 상태. */
export const SESSION_STATUSES = ['active', 'completed'] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

/** QR 토큰 검증 결과 타입. */
export type QrVerifyResult =
  | { valid: true; storeId: string; tableNo: string }
  | { valid: false; reason: string };
