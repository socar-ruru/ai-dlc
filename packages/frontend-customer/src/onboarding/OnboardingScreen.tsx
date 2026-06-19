import { useState } from 'react';
import type {
  AccessibilityOption,
  CustomerContextView,
  Lang,
  SituationOption,
} from '@cto/shared';
import { ACCESSIBILITY_OPTIONS, LANGS, SITUATION_OPTIONS } from '@cto/shared';
import { createContext as createContextApi } from '../api';
import { useAccessibility } from '../providers/AccessibilityProvider';
import { useLanguage } from '../providers/LanguageProvider';

/** 언어 표시 레이블 */
const LANG_LABELS: Record<Lang, string> = {
  ko: '한국어',
  en: 'English',
  ja: '日本語',
  zh: '中文',
};

/** 접근성 옵션 표시 레이블 */
const A11Y_LABELS: Record<AccessibilityOption, string> = {
  LARGE_TEXT: '큰 글씨',
  HIGH_CONTRAST: '고대비',
  SILENT_MODE: '소리 없는 안내',
};

/** 상황 옵션 표시 레이블 */
const SITUATION_LABELS: Record<SituationOption, string> = {
  PET: '반려동물 동반',
  DIETARY: '알러지/식이 제한',
  MINIMAL_STAFF: '직원 도움 최소화',
};

interface Props {
  /** 온보딩 완료 콜백 — 저장된 컨텍스트 뷰를 상위로 전달. */
  onComplete: (context: CustomerContextView) => void;
  /** 건너뛰기 콜백 — 기본값으로 진행. */
  onSkip: () => void;
}

/**
 * OnboardingScreen — 상황 선택 온보딩 화면.
 * US-C2: 언어 / 접근성 / 상황 선택 → 저장 → 메뉴 화면으로 전환.
 * US-A2: 큰글씨·고대비 모드 토글 즉시 반영(AccessibilityProvider 연동).
 */
export function OnboardingScreen({ onComplete, onSkip }: Props): JSX.Element {
  const { lang, setLang } = useLanguage();
  const { options: a11yOptions, setOptions: setA11yOptions } = useAccessibility();

  const [situationOptions, setSituationOptions] = useState<SituationOption[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleA11y(opt: AccessibilityOption): void {
    setA11yOptions(
      a11yOptions.includes(opt)
        ? a11yOptions.filter((o) => o !== opt)
        : [...a11yOptions, opt],
    );
  }

  function toggleSituation(opt: SituationOption): void {
    setSituationOptions(
      situationOptions.includes(opt)
        ? situationOptions.filter((o) => o !== opt)
        : [...situationOptions, opt],
    );
  }

  async function handleSubmit(): Promise<void> {
    setSubmitting(true);
    setError(null);
    try {
      const context = await createContextApi({
        lang,
        accessibilityOptions: a11yOptions,
        situationOptions,
      });
      onComplete(context);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className="onboarding"
      data-testid="onboarding-screen"
      aria-labelledby="onboarding-title"
    >
      <h2 id="onboarding-title">환경 설정</h2>
      <p>편안한 주문 경험을 위해 선택해 주세요. 언제든 변경 가능합니다.</p>

      {/* 언어 선택 */}
      <fieldset data-testid="onboarding-lang-section">
        <legend>언어 선택</legend>
        {LANGS.map((l) => (
          <label key={l} className="onboarding__option">
            <input
              type="radio"
              name="lang"
              value={l}
              checked={lang === l}
              onChange={() => setLang(l)}
              data-testid={`onboarding-lang-${l}`}
            />
            {LANG_LABELS[l]}
          </label>
        ))}
      </fieldset>

      {/* 접근성 옵션 */}
      <fieldset data-testid="onboarding-a11y-section">
        <legend>접근성 옵션</legend>
        {ACCESSIBILITY_OPTIONS.map((opt) => (
          <label key={opt} className="onboarding__option">
            <input
              type="checkbox"
              checked={a11yOptions.includes(opt)}
              onChange={() => toggleA11y(opt)}
              data-testid={`onboarding-a11y-${opt}`}
            />
            {A11Y_LABELS[opt]}
          </label>
        ))}
      </fieldset>

      {/* 상황 옵션 */}
      <fieldset data-testid="onboarding-situation-section">
        <legend>상황 선택</legend>
        {SITUATION_OPTIONS.map((opt) => (
          <label key={opt} className="onboarding__option">
            <input
              type="checkbox"
              checked={situationOptions.includes(opt)}
              onChange={() => toggleSituation(opt)}
              data-testid={`onboarding-situation-${opt}`}
            />
            {SITUATION_LABELS[opt]}
          </label>
        ))}
      </fieldset>

      {error && (
        <p role="alert" data-testid="onboarding-error">
          오류가 발생했습니다: {error}
        </p>
      )}

      <div className="onboarding__actions">
        <button
          type="button"
          className="btn btn--primary"
          data-testid="onboarding-submit"
          onClick={() => void handleSubmit()}
          disabled={submitting}
          aria-busy={submitting}
        >
          {submitting ? '저장 중…' : '시작하기'}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          data-testid="onboarding-skip"
          onClick={onSkip}
          disabled={submitting}
        >
          건너뛰기 (기본값)
        </button>
      </div>
    </section>
  );
}
