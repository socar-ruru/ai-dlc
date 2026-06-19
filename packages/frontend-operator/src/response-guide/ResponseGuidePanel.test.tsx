import { render, screen, waitFor } from '@testing-library/react';
import { ResponseGuidePanel } from './ResponseGuidePanel';
import * as api from '../api';

jest.mock('../api', () => ({
  fetchResponseGuide: jest.fn(),
  fetchMenu: jest.fn(),
  createMenu: jest.fn(),
}));

describe('ResponseGuidePanel', () => {
  it('가이드 항목이 있으면 목록을 표시한다', async () => {
    (api.fetchResponseGuide as jest.Mock).mockResolvedValue({
      contextId: 'ctx-1',
      sessionId: 'sess-1',
      items: [
        { message: '영어 안내 필요', category: 'LANGUAGE' },
        { message: '소리 없는 안내 선호', category: 'ACCESSIBILITY' },
      ],
    });

    render(<ResponseGuidePanel sessionId="sess-1" />);

    await waitFor(() => {
      expect(screen.getByTestId('response-guide-panel')).toBeInTheDocument();
      const items = screen.getAllByTestId('response-guide-item');
      expect(items).toHaveLength(2);
      expect(screen.getByText('영어 안내 필요')).toBeInTheDocument();
      expect(screen.getByText('소리 없는 안내 선호')).toBeInTheDocument();
    });
  });

  it('가이드 항목이 없으면 기본 응대 안내를 표시한다', async () => {
    (api.fetchResponseGuide as jest.Mock).mockResolvedValue({
      contextId: 'ctx-2',
      sessionId: 'sess-2',
      items: [],
    });

    render(<ResponseGuidePanel sessionId="sess-2" />);

    await waitFor(() => {
      expect(screen.getByTestId('response-guide-empty')).toBeInTheDocument();
    });
  });

  it('가이드가 null 이면 기본 응대 안내를 표시한다', async () => {
    (api.fetchResponseGuide as jest.Mock).mockResolvedValue(null);

    render(<ResponseGuidePanel sessionId="sess-3" />);

    await waitFor(() => {
      expect(screen.getByTestId('response-guide-empty')).toBeInTheDocument();
    });
  });

  it('API 오류 시 에러 메시지를 표시한다', async () => {
    (api.fetchResponseGuide as jest.Mock).mockRejectedValue(new Error('fetch error'));

    render(<ResponseGuidePanel sessionId="sess-4" />);

    await waitFor(() => {
      expect(screen.getByTestId('response-guide-error')).toBeInTheDocument();
    });
  });

  it('[민감정보 비노출] 장애명 키워드가 렌더링 결과에 포함되지 않는다', async () => {
    (api.fetchResponseGuide as jest.Mock).mockResolvedValue({
      contextId: 'ctx-5',
      sessionId: 'sess-5',
      items: [
        { message: '소리 없는 안내 선호', category: 'ACCESSIBILITY' },
        { message: '화면/텍스트 중심 안내 선호', category: 'ACCESSIBILITY' },
      ],
    });

    const { container } = render(<ResponseGuidePanel sessionId="sess-5" />);

    await waitFor(() => {
      expect(screen.getByTestId('response-guide-panel')).toBeInTheDocument();
    });

    const sensitiveKeywords = ['장애', '시각장애', '청각장애', 'blind', 'deaf'];
    for (const keyword of sensitiveKeywords) {
      expect(container.textContent).not.toContain(keyword);
    }
  });
});
