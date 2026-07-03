import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ReviewerRole } from '@prisma/client';

export class CreateReviewDto {
  @IsEnum(ReviewerRole)
  reviewerRole: ReviewerRole;

  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsOptional()
  @IsString()
  comment?: string;

  @IsOptional()
  isPublic?: boolean;
}
