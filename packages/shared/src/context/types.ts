import type { Lang } from '../catalog/enums';
import type { AccessibilityOption, SituationOption } from './enums';

/**
 * 고객 컨텍스트 뷰 (API 응답용).
 * 세션 ID는 U3/U4 바인딩 전까지 null 가능(소프트 참조).
 */
export interface CustomerContextView {
  id: string;
  sessionId: string | null;
  lang: Lang;
  accessibilityOptions: AccessibilityOption[];
  situationOptions: SituationOption[];
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

/**
 * 응대 가이드 항목 — 비민감 응대 방식 메시지.
 * 장애명/개인정보 비포함, 직원 화면 전용.
 */
export interface ResponseGuideItem {
  /** 가이드 메시지 (예: "영어 안내 필요") */
  message: string;
  /** 가이드 분류 코드 (프론트 아이콘/정렬용) */
  category: ResponseGuideCategory;
}

/** 응대 가이드 분류 코드. */
export type ResponseGuideCategory = 'LANGUAGE' | 'ACCESSIBILITY' | 'SITUATION';

/** 응대 가이드 집합 (컨텍스트 ID 연계). */
export interface ResponseGuide {
  contextId: string;
  sessionId: string | null;
  items: ResponseGuideItem[];
}

/** 컨텍스트 생성/갱신 요청 입력 (프론트 → API). */
export interface CustomerContextInput {
  sessionId?: string | null;
  lang: Lang;
  accessibilityOptions: AccessibilityOption[];
  situationOptions: SituationOption[];
}
