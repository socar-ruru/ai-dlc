import { parseQrParams } from './QrEntry';

/** 예시 기반 테스트: URL 파싱 순수 함수 (서버 호출 없음). */

describe('parseQrParams', () => {
  it('token 파라미터가 있으면 파싱 결과를 반환한다', () => {
    const result = parseQrParams('?token=abc123');
    expect(result).not.toBeNull();
    expect(result?.token).toBe('abc123');
  });

  it('token 파라미터가 없으면 null을 반환한다', () => {
    expect(parseQrParams('')).toBeNull();
    expect(parseQrParams('?storeId=s1')).toBeNull();
  });

  it('URL 인코딩된 토큰도 올바르게 파싱된다', () => {
    const encoded = encodeURIComponent('eyJzdG9yZUlkIjoic3RvcmUtMSJ9');
    const result = parseQrParams(`?token=${encoded}`);
    expect(result?.token).toBe('eyJzdG9yZUlkIjoic3RvcmUtMSJ9');
  });
});
