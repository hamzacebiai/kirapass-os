import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { HeatingType } from '@prisma/client';

// Editable listing fields. Property/Unit are immutable after creation; status
// transitions go through the lifecycle endpoints, not this DTO.
export class UpdateListingDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  monthlyRent?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  deposit?: number;

  // ── Marketplace presentation (all optional, additive) ──────────────
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  monthlyDues?: number;

  @IsOptional()
  @IsUrl()
  @MaxLength(2048)
  primaryPhotoUrl?: string;

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  @MaxLength(2048, { each: true })
  galleryUrls?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(120)
  neighborhood?: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  publicAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  roomCount?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100000)
  grossArea?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100000)
  netArea?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  buildingAge?: number;

  @IsOptional()
  @IsEnum(HeatingType)
  heatingType?: HeatingType;

  @IsOptional()
  @IsBoolean()
  furnished?: boolean;
}
