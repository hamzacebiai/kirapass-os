import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateApplicationDto {
  @IsUUID()
  listingId: string;

  @IsOptional()
  @IsString()
  message?: string;
}
