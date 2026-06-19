import type { AllergyCode } from '@cto/shared';

/** 알러지 코드 → 표시 라벨/아이콘 매핑 (BR-11, 클라이언트 상수). */
export const ALLERGY_ICON: Record<AllergyCode, { icon: string; label: string }> = {
  EGG: { icon: '🥚', label: '계란' },
  MILK: { icon: '🥛', label: '우유' },
  PEANUT: { icon: '🥜', label: '땅콩' },
  NUT: { icon: '🌰', label: '견과류' },
  SOY: { icon: '🫘', label: '대두' },
  WHEAT: { icon: '🌾', label: '밀' },
  SHELLFISH: { icon: '🦐', label: '갑각류' },
  FISH: { icon: '🐟', label: '어류' },
};
