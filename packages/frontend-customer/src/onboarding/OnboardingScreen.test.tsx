import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { OnboardingScreen } from './OnboardingScreen';
import { LanguageProvider } from '../providers/LanguageProvider';
import { AccessibilityProvider } from '../providers/AccessibilityProvider';
import * as api from '../api';

jest.mock('../api', () => ({
  createContext: jest.fn(),
}));

function renderOnboarding(
  onComplete = jest.fn(),
  onSkip = jest.fn(),
) {
  return render(
    <LanguageProvider>
      <AccessibilityProvider>
        <OnboardingScreen onComplete={onComplete} onSkip={onSkip} />
      </AccessibilityProvider>
    </LanguageProvider>,
  );
}

describe('OnboardingScreen', () => {
  it('온보딩 화면이 렌더링된다', () => {
    renderOnboarding();
    expect(screen.getByTestId('onboarding-screen')).toBeInTheDocument();
    expect(screen.getByTestId('onboarding-lang-section')).toBeInTheDocument();
    expect(screen.getByTestId('onboarding-a11y-section')).toBeInTheDocument();
    expect(screen.getByTestId('onboarding-situation-section')).toBeInTheDocument();
  });

  it('건너뛰기 클릭 시 onSkip 이 호출된다', () => {
    const onSkip = jest.fn();
    renderOnboarding(jest.fn(), onSkip);
    fireEvent.click(screen.getByTestId('onboarding-skip'));
    expect(onSkip).toHaveBeenCalled();
  });

  it('시작하기 클릭 시 createContext 가 선택값과 함께 호출된다', async () => {
    const mockContext = {
      id: 'ctx-1',
      sessionId: null,
      lang: 'ko',
      accessibilityOptions: ['SILENT_MODE'],
      situationOptions: ['PET'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    (api.createContext as jest.Mock).mockResolvedValue(mockContext);

    const onComplete = jest.fn();
    renderOnboarding(onComplete);

    // 접근성 옵션 선택
    fireEvent.click(screen.getByTestId('onboarding-a11y-SILENT_MODE'));
    // 상황 옵션 선택
    fireEvent.click(screen.getByTestId('onboarding-situation-PET'));

    fireEvent.click(screen.getByTestId('onboarding-submit'));

    await waitFor(() => {
      expect(api.createContext).toHaveBeenCalledWith(
        expect.objectContaining({
          lang: 'ko',
          accessibilityOptions: ['SILENT_MODE'],
          situationOptions: ['PET'],
        }),
      );
      expect(onComplete).toHaveBeenCalledWith(mockContext);
    });
  });

  it('API 오류 시 에러 메시지를 표시한다', async () => {
    (api.createContext as jest.Mock).mockRejectedValue(new Error('서버 오류'));
    renderOnboarding();
    fireEvent.click(screen.getByTestId('onboarding-submit'));
    await waitFor(() => {
      expect(screen.getByTestId('onboarding-error')).toBeInTheDocument();
    });
  });

  it('언어 변경 시 라디오 버튼이 업데이트된다', () => {
    renderOnboarding();
    const enRadio = screen.getByTestId('onboarding-lang-en') as HTMLInputElement;
    fireEvent.click(enRadio);
    expect(enRadio.checked).toBe(true);
  });
});
