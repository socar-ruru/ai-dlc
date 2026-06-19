import fc from 'fast-check';

/**
 * U4a PBT 생성기 (PBT-07).
 * QR 페이로드에 사용될 storeId / tableNo 도메인 생성기.
 * 비즈니스 제약(공백 없음, 1~50자)을 준수하는 입력만 생성.
 */

/** 공백 없는 1~50자 문자열 생성기. */
export const noSpaceStringArb = (minLength = 1, maxLength = 50): fc.Arbitrary<string> =>
  fc
    .string({ minLength, maxLength, unit: 'grapheme-ascii' })
    .filter((s) => /^[^\s]{1,50}$/.test(s));

/** UUID 형태의 storeId 생성기. */
export const storeIdArb: fc.Arbitrary<string> = fc.uuid();

/** 테이블 번호 생성기 (1~10자, 영숫자+하이픈). */
export const tableNoArb: fc.Arbitrary<string> = fc
  .stringOf(fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-'), {
    minLength: 1,
    maxLength: 10,
  })
  .filter((s) => s.length > 0);

/** QR 페이로드 생성기 (storeId + tableNo 쌍). */
export const qrPayloadArb: fc.Arbitrary<{ storeId: string; tableNo: string }> = fc.record({
  storeId: storeIdArb,
  tableNo: tableNoArb,
});
