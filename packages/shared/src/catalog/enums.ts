/** 지원 언어 (U1 다국어). 기본/ fallback 언어는 ko. */
export const LANGS = ['ko', 'en', 'ja', 'zh'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'ko';

/** 알러지 고정 코드 집합 (아이콘 매핑은 프론트 상수). */
export const ALLERGY_CODES = [
  'EGG',
  'MILK',
  'PEANUT',
  'NUT',
  'SOY',
  'WHEAT',
  'SHELLFISH',
  'FISH',
] as const;
export type AllergyCode = (typeof ALLERGY_CODES)[number];

/** 펫 옵션 종류 (U1 펫 옵션 관리). */
export const PET_OPTION_TYPES = ['WATER_BOWL', 'POOP_BAG', 'PET_MENU', 'PET_SEAT'] as const;
export type PetOptionType = (typeof PET_OPTION_TYPES)[number];

/** 매장 안내 분류. */
export const STORE_NOTICE_CATEGORIES = ['PET', 'GENERAL'] as const;
export type StoreNoticeCategory = (typeof STORE_NOTICE_CATEGORIES)[number];

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (LANGS as readonly string[]).includes(value);
}

export function isAllergyCode(value: unknown): value is AllergyCode {
  return typeof value === 'string' && (ALLERGY_CODES as readonly string[]).includes(value);
}
