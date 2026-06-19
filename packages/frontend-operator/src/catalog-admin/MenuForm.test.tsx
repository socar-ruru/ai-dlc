import { render, screen, fireEvent } from '@testing-library/react';
import { MenuForm } from './MenuForm';

describe('MenuForm 검증', () => {
  it('ko 이름/가격 누락 시 제출되지 않고 에러를 표시한다', () => {
    const onSubmit = jest.fn();
    render(<MenuForm onSubmit={onSubmit} />);
    fireEvent.click(screen.getByTestId('menu-form-submit'));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByTestId('menu-form-errors')).toBeInTheDocument();
  });

  it('유효 입력 시 onSubmit 이 ko 번역을 포함해 호출된다', () => {
    const onSubmit = jest.fn();
    render(<MenuForm onSubmit={onSubmit} />);
    fireEvent.change(screen.getByTestId('menu-form-category'), { target: { value: 'c1' } });
    fireEvent.change(screen.getByTestId('menu-form-price'), { target: { value: '9000' } });
    fireEvent.change(screen.getByTestId('menu-form-name-ko'), { target: { value: '불고기' } });
    fireEvent.click(screen.getByTestId('menu-form-submit'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        categoryId: 'c1',
        price: 9000,
        translations: expect.arrayContaining([{ lang: 'ko', name: '불고기' }]),
      }),
    );
  });
});
