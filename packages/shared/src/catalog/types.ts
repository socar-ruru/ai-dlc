import { AllergyCode, Lang, PetOptionType, StoreNoticeCategory } from './enums';

/** 식이 플래그 (boolean 집합). */
export interface DietFlags {
  isVegan: boolean;
  isHalal: boolean;
  isAlcoholFree: boolean;
  containsPork: boolean;
}

/** 고객 메뉴 조회 뷰 (현지화 적용). */
export interface MenuView {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  howToEat: string | null;
  price: number;
  imageUrl: string | null;
  spiciness: number;
  recommendedServings: number | null;
  ingredients: string[];
  allergies: AllergyCode[];
  diet: DietFlags;
  isSoldOut: boolean;
}

export interface CategoryView {
  id: string;
  name: string;
  displayOrder: number;
  menus: MenuView[];
}

/** ---- 관리자 DTO (요청 본문 형태, BE class-validator와 정렬) ---- */
export interface TranslationInput {
  lang: Lang;
  name: string;
  description?: string | null;
  howToEat?: string | null;
}

export interface MenuCreateInput {
  categoryId: string;
  price: number;
  imageUrl?: string | null;
  spiciness?: number;
  recommendedServings?: number | null;
  diet?: Partial<DietFlags>;
  translations: TranslationInput[]; // ko 필수
}

export type MenuUpdateInput = Partial<Omit<MenuCreateInput, 'translations'>> & {
  isVisible?: boolean;
  isSoldOut?: boolean;
};

export interface TagInput {
  allergies?: AllergyCode[];
  ingredients?: { lang: Lang; texts: string[] }[];
  spiciness?: number;
  diet?: Partial<DietFlags>;
}

export interface PetOptionInput {
  type: PetOptionType;
  isEnabled: boolean;
  label: string;
}

export interface StoreNoticeInput {
  category: StoreNoticeCategory;
  content: string;
  isActive: boolean;
}
