import { IsBoolean, IsOptional } from 'class-validator';

/**
 * Public-profile fields a tenant may toggle. Only these are accepted; the
 * global ValidationPipe (whitelist + forbidNonWhitelisted) rejects any other
 * property, so internal/ownership fields (id, tenantId, agencyId,
 * shareableSlug, createdAt, updatedAt) can never be mass-assigned.
 */
export class UpdateTenantProfileDto {
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsBoolean()
  showScore?: boolean;

  @IsOptional()
  @IsBoolean()
  showBadges?: boolean;

  @IsOptional()
  @IsBoolean()
  showReviews?: boolean;

  @IsOptional()
  @IsBoolean()
  showName?: boolean;
}
