import { useEffect, useState } from 'react';
import type { ResponseGuide, ResponseGuideItem } from '@cto/shared';
import { fetchResponseGuide } from '../api';

/** 카테고리 아이콘/레이블 */
const CATEGORY_META: Record<ResponseGuideItem['category'], { icon: string; label: string }> = {
  LANGUAGE: { icon: '🌐', label: '언어' },
  ACCESSIBILITY: { icon: '♿', label: '접근성' },
  SITUATION: { icon: '🐾', label: '상황' },
};

interface Props {
  /** 테이블 세션 ID. */
  sessionId: string;
}

/**
 * ResponseGuidePanel — 운영자 콘솔 응대 가이드 패널.
 *
 * US-S3: 고객 컨텍스트에서 파생된 비민감 응대 가이드만 표시.
 * 장애명/개인정보는 절대 표시하지 않음.
 */
export function ResponseGuidePanel({ sessionId }: Props): JSX.Element {
  const [guide, setGuide] = useState<ResponseGuide | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    fetchResponseGuide(sessionId)
      .then((data) => {
        if (!active) return;
        setGuide(data);
        setError(null);
      })
      .catch((e: Error) => active && setError(e.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [sessionId]);

  if (loading) return <p>응대 가이드 로딩 중…</p>;
  if (error) return <p role="alert" data-testid="response-guide-error">가이드를 불러오지 못했습니다.</p>;
  if (!guide || guide.items.length === 0) {
    return (
      <div className="response-guide response-guide--empty" data-testid="response-guide-empty">
        <p>특별 응대 가이드 없음 (기본 응대)</p>
      </div>
    );
  }

  return (
    <section
      className="response-guide"
      data-testid="response-guide-panel"
      aria-label="응대 가이드"
    >
      <h3 className="response-guide__title">응대 가이드</h3>
      <ul className="response-guide__list">
        {guide.items.map((item, idx) => {
          const meta = CATEGORY_META[item.category];
          return (
            <li
              key={idx}
              className={`response-guide__item response-guide__item--${item.category.toLowerCase()}`}
              data-testid="response-guide-item"
            >
              <span className="response-guide__icon" aria-hidden="true">
                {meta.icon}
              </span>
              <span className="response-guide__message">{item.message}</span>
              <span className="response-guide__category-label sr-only">{meta.label}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
