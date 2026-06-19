import { IsNotEmpty, IsString, Matches } from 'class-validator';

/**
 * 테이블 등록 DTO. US-M4.
 * tableNo: 매장 내 구분자. 공백 불가, 1~50자.
 */
export class RegisterTableDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[^\s]{1,50}$/, { message: 'tableNo는 공백 없이 1~50자여야 합니다' })
  tableNo!: string;
}

/**
 * QR 토큰 검증 요청 DTO. US-C1.
 */
export class VerifyQrTokenDto {
  @IsString()
  @IsNotEmpty()
  token!: string;
}

/**
 * 세션 완료 요청 DTO.
 * 주문 스냅샷은 서버가 직접 조회하므로 DTO에는 sessionId만 받음.
 * (실제 스냅샷 수집은 U5 연동 시 확장)
 */
export class CompleteSessionDto {
  @IsString()
  @IsNotEmpty()
  sessionId!: string;
}
