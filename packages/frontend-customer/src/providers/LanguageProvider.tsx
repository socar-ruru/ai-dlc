import { createContext, useContext, useState } from 'react';
import type { Lang } from '@cto/shared';
import { DEFAULT_LANG } from '@cto/shared';

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: DEFAULT_LANG,
  setLang: () => undefined,
});

/**
 * LanguageProvider — 전역 언어 컨텍스트.
 * OnboardingScreen 에서 선택한 언어를 하위 전체 트리에 주입한다.
 * US-C2, US-A1 (다국어 안내).
 */
export function LanguageProvider({
  children,
  initialLang = DEFAULT_LANG,
}: {
  children: React.ReactNode;
  initialLang?: Lang;
}): JSX.Element {
  const [lang, setLang] = useState<Lang>(initialLang);

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
