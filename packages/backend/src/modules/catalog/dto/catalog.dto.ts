import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ALLERGY_CODES,
  AllergyCode,
  LANGS,
  Lang,
  PET_OPTION_TYPES,
  PetOptionType,
  STORE_NOTICE_CATEGORIES,
  StoreNoticeCategory,
} from '@cto/shared';

export class DietFlagsDto {
  @IsOptional() @IsBoolean() isVegan?: boolean;
  @IsOptional() @IsBoolean() isHalal?: boolean;
  @IsOptional() @IsBoolean() isAlcoholFree?: boolean;
  @IsOptional() @IsBoolean() containsPork?: boolean;
}

export class TranslationDto {
  @IsIn(LANGS as unknown as string[]) lang!: Lang;
  @IsString() name!: string; // BR-1: name 필수
  @IsOptional() @IsString() description?: string | null;
  @IsOptional() @IsString() howToEat?: string | null;
}

export class CreateMenuDto {
  @IsString() categoryId!: string; // BR-1
  @IsInt() @Min(1) price!: number; // BR-2: 0 초과
  @IsOptional() @IsString() imageUrl?: string | null;
  @IsOptional() @IsInt() @Min(0) spiciness?: number;
  @IsOptional() @IsInt() @Min(1) recommendedServings?: number | null;
  @IsOptional() @ValidateNested() @Type(() => DietFlagsDto) diet?: DietFlagsDto;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => TranslationDto)
  translations!: TranslationDto[]; // ko 포함은 서비스에서 BR-1/14 검증
}

export class UpdateMenuDto {
  @IsOptional() @IsString() categoryId?: string;
  @IsOptional() @IsInt() @Min(1) price?: number;
  @IsOptional() @IsString() imageUrl?: string | null;
  @IsOptional() @IsInt() @Min(0) spiciness?: number;
  @IsOptional() @IsInt() @Min(1) recommendedServings?: number | null;
  @IsOptional() @ValidateNested() @Type(() => DietFlagsDto) diet?: DietFlagsDto;
  @IsOptional() @IsBoolean() isVisible?: boolean;
  @IsOptional() @IsBoolean() isSoldOut?: boolean;
}

export class ReorderDto {
  @IsArray() @IsString({ each: true }) orderedIds!: string[];
}

export class SetTagsDto {
  @IsOptional()
  @IsArray()
  @IsIn(ALLERGY_CODES as unknown as string[], { each: true })
  allergies?: AllergyCode[]; // BR-4

  @IsOptional() @IsInt() @Min(0) spiciness?: number;
  @IsOptional() @ValidateNested() @Type(() => DietFlagsDto) diet?: DietFlagsDto;
}

export class PetOptionDto {
  @IsIn(PET_OPTION_TYPES as unknown as string[]) type!: PetOptionType;
  @IsBoolean() isEnabled!: boolean;
  @IsString() label!: string;
}

export class StoreNoticeDto {
  @IsIn(STORE_NOTICE_CATEGORIES as unknown as string[]) category!: StoreNoticeCategory;
  @IsString() content!: string;
  @IsBoolean() isActive!: boolean;
}
