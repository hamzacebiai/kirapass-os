import {
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

// Public marketplace tenant self-registration. `listingId` is the listing the
// visitor is applying to — the tenant's agency is derived from it server-side
// (Tenant.agencyId is required; no agency is chosen by the visitor).
export class RegisterTenantDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  firstName: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  lastName: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @IsUUID()
  listingId: string;
}
