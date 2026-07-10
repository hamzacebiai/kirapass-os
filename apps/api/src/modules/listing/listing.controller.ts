import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ListingService } from './listing.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Permission } from '../auth/authz/permissions.enum';

// Marketplace Listing (additive). Reuses existing Property permissions — a
// listing is a property-scoped marketplace capability — so no new permission
// is introduced and existing role mappings apply unchanged.
@Controller('listings')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ListingController {
  constructor(private readonly listings: ListingService) {}

  @Post()
  @Permissions(Permission.PropertyWrite)
  create(@Body() dto: CreateListingDto) {
    return this.listings.create(dto);
  }

  @Get()
  @Permissions(Permission.PropertyRead)
  list(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('includeArchived') includeArchived?: string,
  ) {
    return this.listings.list(page, pageSize, includeArchived);
  }

  @Get(':id')
  @Permissions(Permission.PropertyRead)
  getById(@Param('id') id: string) {
    return this.listings.getById(id);
  }

  @Patch(':id')
  @Permissions(Permission.PropertyWrite)
  update(@Param('id') id: string, @Body() dto: UpdateListingDto) {
    return this.listings.update(id, dto);
  }

  @Patch(':id/publish')
  @Permissions(Permission.PropertyWrite)
  publish(@Param('id') id: string) {
    return this.listings.publish(id);
  }

  @Patch(':id/pause')
  @Permissions(Permission.PropertyWrite)
  pause(@Param('id') id: string) {
    return this.listings.pause(id);
  }

  @Patch(':id/archive')
  @Permissions(Permission.PropertyDelete)
  archive(@Param('id') id: string) {
    return this.listings.archive(id);
  }
}
