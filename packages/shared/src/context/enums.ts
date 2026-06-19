/** 지원 언어 목록 (catalog/enums.ts 와 동일 — 중앙화). U2에서 재수출. */
export { LANGS, DEFAULT_LANG, isLang } from '../catalog/enums';
export type { Lang } from '../catalog/enums';

/** 접근성 옵션 키 (큰글씨 / 고대비 / 소리없는 안내). */
export const ACCESSIBILITY_OPTIONS = ['LARGE_TEXT', 'HIGH_CONTRAST', 'SILENT_MODE'] as const;
export type AccessibilityOption = (typeof ACCESSIBILITY_OPTIONS)[number];

/** 상황 옵션 키 (반려동물 / 식이제한 / 직원도움 최소화). */
export const SITUATION_OPTIONS = ['PET', 'DIETARY', 'MINIMAL_STAFF'] as const;
export type SituationOption = (typeof SITUATION_OPTIONS)[number];

export function isAccessibilityOption(value: unknown): value is AccessibilityOption {
  return typeof value === 'string' && (ACCESSIBILITY_OPTIONS as readonly string[]).includes(value);
}

export function isSituationOption(value: unknown): value is SituationOption {
  return typeof value === 'string' && (SITUATION_OPTIONS as readonly string[]).includes(value);
}
