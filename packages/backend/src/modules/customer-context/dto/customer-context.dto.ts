import {
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  ACCESSIBILITY_OPTIONS,
  AccessibilityOption,
  LANGS,
  Lang,
  SITUATION_OPTIONS,
  SituationOption,
} from '@cto/shared';

/** 고객 컨텍스트 생성/갱신 DTO. US-C2 온보딩 제출 요청. */
export class UpsertCustomerContextDto {
  /** 세션 ID (소프트 참조, 온보딩 시점에는 미확정일 수 있음). */
  @IsOptional()
  @IsUUID()
  sessionId?: string | null;

  /** 선택 언어. 기본값: 'ko'. */
  @IsIn(LANGS as unknown as string[])
  lang!: Lang;

  /** 접근성 옵션 배열 (중복 없음, 빈 배열 허용). */
  @IsArray()
  @IsIn(ACCESSIBILITY_OPTIONS as unknown as string[], { each: true })
  accessibilityOptions!: AccessibilityOption[];

  /** 상황 옵션 배열 (중복 없음, 빈 배열 허용). */
  @IsArray()
  @IsIn(SITUATION_OPTIONS as unknown as string[], { each: true })
  situationOptions!: SituationOption[];
}

/** 세션 ID 바인딩 DTO (U3 주문 생성 시 컨텍스트와 세션 연결). */
export class BindSessionDto {
  @IsUUID()
  sessionId!: string;
}

/** 세션 ID 로 응대 가이드 조회 쿼리. */
export class GetGuideQueryDto {
  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsUUID()
  contextId?: string;
}
