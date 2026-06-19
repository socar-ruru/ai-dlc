import {
  AccessibilityOption,
  Lang,
  ResponseGuide,
  ResponseGuideCategory,
  ResponseGuideItem,
  SituationOption,
} from '@cto/shared';
import { CustomerContext } from './entities/customer-context.entity';

/**
 * 고객 컨텍스트 → 비민감 응대 가이드 매핑.
 *
 * 설계 원칙:
 * - 순수 함수(Pure): 동일 입력 → 동일 출력(결정성). ⚙️PBT-03 대상.
 * - 비민감성: 장애명·개인정보 절대 미포함. 응대 방식("영어 안내 필요") 만 출력.
 * - 외부 상태 의존 없음(DB/IO 없음).
 */
export class ResponseGuideMapper {
  /** 컨텍스트 엔티티 → 응대 가이드 생성. */
  static map(context: CustomerContext): ResponseGuide {
    const items: ResponseGuideItem[] = [
      ...ResponseGuideMapper.mapLang(context.lang),
      ...ResponseGuideMapper.mapAccessibility(context.accessibilityOptions ?? []),
      ...ResponseGuideMapper.mapSituation(context.situationOptions ?? []),
    ];

    return {
      contextId: context.id,
      sessionId: context.sessionId,
      items,
    };
  }

  /** 언어 → 가이드 (비기본 언어만 안내 항목 생성). */
  private static mapLang(lang: Lang): ResponseGuideItem[] {
    const LANG_GUIDE: Partial<Record<Lang, string>> = {
      en: '영어 안내 필요',
      ja: '일본어 안내 필요',
      zh: '중국어 안내 필요',
    };
    const message = LANG_GUIDE[lang];
    if (!message) return [];
    return [{ message, category: 'LANGUAGE' as ResponseGuideCategory }];
  }

  /** 접근성 옵션 → 가이드 항목 배열. */
  private static mapAccessibility(options: AccessibilityOption[]): ResponseGuideItem[] {
    const ACCESSIBILITY_GUIDE: Record<AccessibilityOption, string> = {
      LARGE_TEXT: '화면/텍스트 중심 안내 선호',
      HIGH_CONTRAST: '화면/텍스트 중심 안내 선호',
      SILENT_MODE: '소리 없는 안내 선호',
    };

    // 중복 메시지 제거: LARGE_TEXT와 HIGH_CONTRAST가 같은 메시지이므로 Set으로 dedup
    const seen = new Set<string>();
    return options.flatMap((opt) => {
      const message = ACCESSIBILITY_GUIDE[opt];
      if (seen.has(message)) return [];
      seen.add(message);
      return [{ message, category: 'ACCESSIBILITY' as ResponseGuideCategory }];
    });
  }

  /** 상황 옵션 → 가이드 항목 배열. */
  private static mapSituation(options: SituationOption[]): ResponseGuideItem[] {
    const SITUATION_GUIDE: Record<SituationOption, string> = {
      PET: '펫 물그릇 요청',
      DIETARY: '알러지 확인 필요',
      MINIMAL_STAFF: '직원 도움 최소화 요청',
    };
    return options.map((opt) => ({
      message: SITUATION_GUIDE[opt],
      category: 'SITUATION' as ResponseGuideCategory,
    }));
  }
}
