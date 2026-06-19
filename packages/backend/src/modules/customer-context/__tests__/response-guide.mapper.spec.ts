import fc from 'fast-check';
import { CustomerContext } from '../entities/customer-context.entity';
import { ResponseGuideMapper } from '../response-guide.mapper';
import { customerContextArb } from './arbitraries';

/**
 * ResponseGuideMapper PBT + 예시 기반 테스트.
 *
 * 적용 PBT:
 * - PBT-03 invariant: 결정성(동일 입력 → 동일 출력)
 * - PBT-03 invariant: 비민감성(민감 키워드 절대 미포함)
 * - PBT-07 generator: customerContextArb 사용
 */

/** 민감 키워드 목록 (장애명·진단명 등). */
const SENSITIVE_KEYWORDS = [
  '장애',
  '시각장애',
  '청각장애',
  '저시력',
  '난청',
  '휠체어',
  '장애인',
  'disability',
  'blind',
  'deaf',
  'handicap',
];

describe('ResponseGuideMapper (PBT + 예시)', () => {
  // PBT-03 invariant: 결정성 — 동일 컨텍스트에 대해 항상 동일한 가이드 생성
  it('[PBT-03] 동일 컨텍스트 입력에 대해 항상 동일한 응대 가이드를 생성한다 (결정성)', () => {
    fc.assert(
      fc.property(customerContextArb, (context) => {
        const a = ResponseGuideMapper.map(context);
        const b = ResponseGuideMapper.map(context);
        expect(a).toEqual(b);
      }),
    );
  });

  // PBT-03 invariant: 비민감성 — 어떤 컨텍스트 조합이어도 민감 키워드 미포함
  it('[PBT-03] 어떤 컨텍스트 조합에서도 응대 가이드에 민감 개인정보가 포함되지 않는다', () => {
    fc.assert(
      fc.property(customerContextArb, (context) => {
        const guide = ResponseGuideMapper.map(context);
        for (const item of guide.items) {
          for (const keyword of SENSITIVE_KEYWORDS) {
            expect(item.message).not.toContain(keyword);
          }
        }
      }),
    );
  });

  // PBT-03 invariant: 빈 옵션 = 빈 가이드(언어 기본값 ko 제외)
  it('[PBT-03] 기본 언어(ko) + 빈 옵션 컨텍스트에서 가이드 항목은 0개다', () => {
    const context = Object.assign(new CustomerContext(), {
      id: 'ctx-1',
      sessionId: null,
      lang: 'ko',
      accessibilityOptions: [],
      situationOptions: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const guide = ResponseGuideMapper.map(context);
    expect(guide.items).toHaveLength(0);
  });

  // 예시: 언어 가이드
  it('[예시] lang=en → "영어 안내 필요" 가이드 생성', () => {
    const context = Object.assign(new CustomerContext(), {
      id: 'ctx-2',
      sessionId: null,
      lang: 'en',
      accessibilityOptions: [],
      situationOptions: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const guide = ResponseGuideMapper.map(context);
    expect(guide.items).toContainEqual(
      expect.objectContaining({ message: '영어 안내 필요', category: 'LANGUAGE' }),
    );
  });

  // 예시: 접근성 — 소리없는 안내
  it('[예시] accessibilityOptions=[SILENT_MODE] → "소리 없는 안내 선호" 가이드 생성', () => {
    const context = Object.assign(new CustomerContext(), {
      id: 'ctx-3',
      sessionId: null,
      lang: 'ko',
      accessibilityOptions: ['SILENT_MODE'],
      situationOptions: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const guide = ResponseGuideMapper.map(context);
    expect(guide.items).toContainEqual(
      expect.objectContaining({ message: '소리 없는 안내 선호', category: 'ACCESSIBILITY' }),
    );
  });

  // 예시: 상황 — 펫 + 식이
  it('[예시] situationOptions=[PET, DIETARY] → 펫 물그릇 + 알러지 가이드 생성', () => {
    const context = Object.assign(new CustomerContext(), {
      id: 'ctx-4',
      sessionId: 'sess-1',
      lang: 'ko',
      accessibilityOptions: [],
      situationOptions: ['PET', 'DIETARY'],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const guide = ResponseGuideMapper.map(context);
    expect(guide.contextId).toBe('ctx-4');
    expect(guide.sessionId).toBe('sess-1');
    const messages = guide.items.map((i) => i.message);
    expect(messages).toContain('펫 물그릇 요청');
    expect(messages).toContain('알러지 확인 필요');
  });

  // 예시: 모든 옵션 조합
  it('[예시] 모든 옵션 선택 시 전 카테고리 가이드가 생성된다', () => {
    const context = Object.assign(new CustomerContext(), {
      id: 'ctx-5',
      sessionId: null,
      lang: 'ja',
      accessibilityOptions: ['LARGE_TEXT', 'HIGH_CONTRAST', 'SILENT_MODE'],
      situationOptions: ['PET', 'DIETARY', 'MINIMAL_STAFF'],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const guide = ResponseGuideMapper.map(context);
    const categories = guide.items.map((i) => i.category);
    expect(categories).toContain('LANGUAGE');
    expect(categories).toContain('ACCESSIBILITY');
    expect(categories).toContain('SITUATION');
  });

  // 예시: LARGE_TEXT + HIGH_CONTRAST 중복 메시지 dedup
  it('[예시] LARGE_TEXT + HIGH_CONTRAST 동시 선택 시 동일 메시지는 한 번만 나온다', () => {
    const context = Object.assign(new CustomerContext(), {
      id: 'ctx-6',
      sessionId: null,
      lang: 'ko',
      accessibilityOptions: ['LARGE_TEXT', 'HIGH_CONTRAST'],
      situationOptions: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const guide = ResponseGuideMapper.map(context);
    const messages = guide.items.map((i) => i.message);
    const deduped = [...new Set(messages)];
    expect(messages).toHaveLength(deduped.length);
  });
});
