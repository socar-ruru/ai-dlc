import fc from 'fast-check';
import { MenuTranslation } from '../entities/menu-translation.entity';
import { resolveTranslation } from '../menu-localizer';
import { translationsArb } from './arbitraries';

describe('menu-localizer (PBT + 예시)', () => {
  // PBT-03 invariant: fallback 결정성
  it('동일 입력에 대해 항상 동일한 번역을 선택한다 (결정성)', () => {
    fc.assert(
      fc.property(translationsArb(true), fc.constantFrom('ko', 'en', 'ja', 'zh') as fc.Arbitrary<'ko' | 'en' | 'ja' | 'zh'>, (translations, lang) => {
        const a = resolveTranslation(translations, lang);
        const b = resolveTranslation(translations, lang);
        expect(a).toBe(b);
      }),
    );
  });

  // PBT-03 invariant: 선택 언어 있으면 그 언어, 없으면 ko fallback
  it('선택 언어가 있으면 그 언어를, 없으면 ko로 fallback 한다', () => {
    fc.assert(
      fc.property(translationsArb(true), fc.constantFrom('ko', 'en', 'ja', 'zh') as fc.Arbitrary<'ko' | 'en' | 'ja' | 'zh'>, (translations, lang) => {
        const result = resolveTranslation(translations, lang);
        expect(result).toBeDefined();
        const hasLang = translations.some((t) => t.lang === lang);
        if (hasLang) {
          expect(result?.lang).toBe(lang);
        } else {
          expect(result?.lang).toBe('ko');
        }
      }),
    );
  });

  // 예시 기반(PBT-10): 핵심 케이스 고정
  it('예시: en 없을 때 ko 로 fallback', () => {
    const translations = [
      Object.assign(new MenuTranslation(), { lang: 'ko', name: '불고기' }),
      Object.assign(new MenuTranslation(), { lang: 'ja', name: 'プルコギ' }),
    ];
    expect(resolveTranslation(translations, 'en')?.name).toBe('불고기');
    expect(resolveTranslation(translations, 'ja')?.name).toBe('プルコギ');
  });
});
