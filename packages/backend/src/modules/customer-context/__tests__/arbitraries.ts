import fc from 'fast-check';
import {
  ACCESSIBILITY_OPTIONS,
  AccessibilityOption,
  LANGS,
  Lang,
  SITUATION_OPTIONS,
  SituationOption,
} from '@cto/shared';
import { CustomerContext } from '../entities/customer-context.entity';

/** 도메인 생성기 (PBT-07): 비즈니스 제약을 준수하는 입력 생성. */

export const langArb: fc.Arbitrary<Lang> = fc.constantFrom(...LANGS);

export const accessibilityOptionsArb: fc.Arbitrary<AccessibilityOption[]> = fc.uniqueArray(
  fc.constantFrom(...ACCESSIBILITY_OPTIONS),
  { maxLength: ACCESSIBILITY_OPTIONS.length },
);

export const situationOptionsArb: fc.Arbitrary<SituationOption[]> = fc.uniqueArray(
  fc.constantFrom(...SITUATION_OPTIONS),
  { maxLength: SITUATION_OPTIONS.length },
);

/**
 * 유효한 CustomerContext 엔티티 생성기.
 * sessionId 는 nullable(소프트 참조 반영).
 */
export const customerContextArb: fc.Arbitrary<CustomerContext> = fc
  .record({
    id: fc.uuid(),
    sessionId: fc.option(fc.uuid(), { nil: null }),
    lang: langArb,
    accessibilityOptions: accessibilityOptionsArb,
    situationOptions: situationOptionsArb,
    createdAt: fc.date(),
    updatedAt: fc.date(),
  })
  .map((r) => Object.assign(new CustomerContext(), r));
