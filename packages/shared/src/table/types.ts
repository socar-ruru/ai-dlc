import { SessionStatus } from './enums';

/** QR 토큰 내부 페이로드. */
export interface QrTokenPayload {
  storeId: string;
  tableNo: string;
  /** 위변조 방지 서명 (TokenService 내부에서 생성). */
  sig: string;
}

/** 테이블 등록 응답 (관리자 QR 생성). US-M4 */
export interface TableRegisteredView {
  id: string;
  storeId: string;
  tableNo: string;
  qrToken: string;
  /** QR 이미지를 직접 렌더링하기 위한 URL-safe 문자열. */
  qrDataUrl: string;
}

/** 활성 세션 뷰. U3(Ordering)이 소비. */
export interface ActiveSessionView {
  sessionId: string;
  tableId: string;
  storeId: string;
  startedAt: string; // ISO 8601
  status: SessionStatus;
}

/** QR 진입 파싱 결과 (고객 SPA 진입점). US-C1 */
export interface QrEntryParams {
  storeId: string;
  tableNo: string;
  token: string;
}
