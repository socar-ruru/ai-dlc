import { DEFAULT_LANG, Lang } from '@cto/shared';

export interface LocalizableField {
  lang: Lang;
  name: string;
  description?: string | null;
  howToEat?: string | null;
}

/**
 * 다국어 fallback 해석 (BR-8, Q1=A).
 * 선택 언어 번역이 없으면 기본 언어(ko)로 fallback.
 * 결정성: 동일 입력 → 동일 출력 (PBT-03 대상).
 */
export function resolveTranslation<T extends LocalizableField>(
  translations: readonly T[],
  lang: Lang,
): T | undefined {
  return (
    translations.find((t) => t.lang === lang) ??
    translations.find((t) => t.lang === DEFAULT_LANG)
  );
}

/** 언어별 단순 텍스트 목록(재료 등) fallback 해석. */
export function resolveLocalizedTexts(
  items: readonly { lang: Lang; text: string }[],
  lang: Lang,
): string[] {
  const selected = items.filter((i) => i.lang === lang);
  if (selected.length > 0) {
    return selected.map((i) => i.text);
  }
  return items.filter((i) => i.lang === DEFAULT_LANG).map((i) => i.text);
}
