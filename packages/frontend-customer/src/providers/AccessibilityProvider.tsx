import { createContext, useContext, useEffect, useState } from 'react';
import type { AccessibilityOption } from '@cto/shared';

interface AccessibilityContextValue {
  options: AccessibilityOption[];
  setOptions: (options: AccessibilityOption[]) => void;
  hasOption: (opt: AccessibilityOption) => boolean;
}

const AccessibilityContext = createContext<AccessibilityContextValue>({
  options: [],
  setOptions: () => undefined,
  hasOption: () => false,
});

/**
 * AccessibilityProvider — 전역 접근성 컨텍스트.
 * 큰글씨(LARGE_TEXT) / 고대비(HIGH_CONTRAST) / 소리없음(SILENT_MODE) 모드를
 * <body> 의 data-attribute 와 CSS 클래스로 반영하여 UI 전체에 적용한다.
 * US-C2, US-A2 (저시력 모드).
 */
export function AccessibilityProvider({
  children,
  initialOptions = [],
}: {
  children: React.ReactNode;
  initialOptions?: AccessibilityOption[];
}): JSX.Element {
  const [options, setOptions] = useState<AccessibilityOption[]>(initialOptions);

  useEffect(() => {
    const body = document.body;
    body.classList.toggle('a11y-large-text', options.includes('LARGE_TEXT'));
    body.classList.toggle('a11y-high-contrast', options.includes('HIGH_CONTRAST'));
    body.dataset.silentMode = options.includes('SILENT_MODE') ? 'true' : 'false';
  }, [options]);

  const hasOption = (opt: AccessibilityOption): boolean => options.includes(opt);

  return (
    <AccessibilityContext.Provider value={{ options, setOptions, hasOption }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  return useContext(AccessibilityContext);
}
