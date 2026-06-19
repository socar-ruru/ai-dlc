import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { CustomerContextView, QrEntryParams } from '@cto/shared';
import { MenuBrowse } from './menu/MenuBrowse';
import { OnboardingScreen } from './onboarding/OnboardingScreen';
import { QrEntry } from './entry/QrEntry';
import { LanguageProvider, useLanguage } from './providers/LanguageProvider';
import { AccessibilityProvider } from './providers/AccessibilityProvider';

// ──────────────────────────────────────────────────────────────────────
// 앱 진입 흐름:
//   1. ?token= 파라미터 있음 → QrEntry(QR/NFC 검증) → MenuBrowse
//   2. ?token= 없음          → OnboardingScreen(온보딩) → MenuBrowse
// ──────────────────────────────────────────────────────────────────────
const initialParams = new URLSearchParams(window.location.search);
const hasToken = initialParams.has('token');
const initialStoreId = initialParams.get('storeId') ?? 'store-1';
const initialLang = (initialParams.get('lang') as 'ko' | 'en' | 'ja' | 'zh') ?? 'ko';

type Screen = 'qr-entry' | 'onboarding' | 'menu';

function App(): JSX.Element {
  const { lang } = useLanguage();

  const [screen, setScreen] = useState<Screen>(hasToken ? 'qr-entry' : 'onboarding');
  const [storeId, setStoreId] = useState<string>(initialStoreId);
  const [contextId, setContextId] = useState<string | null>(null);

  function handleQrSuccess(params: QrEntryParams): void {
    setStoreId(params.storeId);
    setScreen('menu');
  }

  function handleQrError(_reason: string): void {
    // QR 검증 실패 시 온보딩으로 폴백
    setScreen('onboarding');
  }

  function handleOnboardingComplete(context: CustomerContextView): void {
    setContextId(context.id);
    setScreen('menu');
  }

  function handleOnboardingSkip(): void {
    setScreen('menu');
  }

  return (
    <main className="app">
      <h1>모두의 테이블오더</h1>

      {screen === 'qr-entry' && (
        <QrEntry onSuccess={handleQrSuccess} onError={handleQrError} />
      )}

      {screen === 'onboarding' && (
        <OnboardingScreen
          onComplete={handleOnboardingComplete}
          onSkip={handleOnboardingSkip}
        />
      )}

      {screen === 'menu' && (
        <MenuBrowse storeId={storeId} lang={lang} />
      )}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LanguageProvider initialLang={initialLang}>
      <AccessibilityProvider>
        <App />
      </AccessibilityProvider>
    </LanguageProvider>
  </React.StrictMode>,
);
