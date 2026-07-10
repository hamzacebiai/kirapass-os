import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApplicationService } from './application.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { TenantJwtAuthGuard } from '../tenant-auth/guards/tenant-jwt-auth.guard';

// TENANT side. tenantId comes ONLY from the validated tenant JWT (req.user),
// never from a URL param or body — reuses the existing tenant auth guard.
@Controller('applications')
@UseGuards(TenantJwtAuthGuard)
export class ApplicationController {
  constructor(private readonly applications: ApplicationService) {}

  private tenantId(req: { user?: { tenantId?: string } }): string {
    return req.user?.tenantId ?? '';
  }

  @Post()
  create(
    @Body() dto: CreateApplicationDto,
    @Req() req: { user?: { tenantId?: string } },
  ) {
    return this.applications.create(this.tenantId(req), dto);
  }

  @Get()
  listMine(@Req() req: { user?: { tenantId?: string } }) {
    return this.applications.listMine(this.tenantId(req));
  }

  @Get(':id')
  getMine(
    @Param('id') id: string,
    @Req() req: { user?: { tenantId?: string } },
  ) {
    return this.applications.getMine(id, this.tenantId(req));
  }
}
