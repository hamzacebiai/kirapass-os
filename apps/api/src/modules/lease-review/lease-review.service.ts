import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TenantPrismaService } from '../../common/prisma/tenant-prisma.service';
import { getRequestContext } from '../../common/request-context';
import { CreateReviewDto } from './dto/create-review.dto';

const REVIEW_WINDOW_DAYS = 30;

@Injectable()
export class LeaseReviewService {
  constructor(private readonly prisma: TenantPrismaService) {}

  private ctx() {
    const c = getRequestContext();
    if (!c?.agencyId) throw new ForbiddenException('No agency context');
    return c;
  }

  async createByAgency(leaseId: string, dto: CreateReviewDto) {
    const { agencyId } = this.ctx();
    const lease = await this.prisma.lease.findFirst({ where: { id: leaseId } });
    if (!lease) throw new NotFoundException('Lease not found');
    this.assertReviewable(lease);
    const existing = await this.prisma.leaseReview.findUnique({
      where: { leaseId_reviewerRole: { leaseId, reviewerRole: 'AGENCY' } },
    });
    if (existing) throw new BadRequestException('Review already submitted');
    return this.prisma.leaseReview.create({
      data: {
        leaseId,
        agencyId,
        reviewerRole: 'AGENCY',
        rating: dto.rating,
        comment: dto.comment,
        isPublic: dto.isPublic ?? false,
      },
    });
  }

  async createByTenant(leaseId: string, tenantId: string, dto: CreateReviewDto) {
    const lease = await this.prisma.lease.findFirst({ where: { id: leaseId } });
    if (!lease || lease.tenantId !== tenantId)
      throw new NotFoundException('Lease not found');
    this.assertReviewable(lease);
    const existing = await this.prisma.leaseReview.findUnique({
      where: { leaseId_reviewerRole: { leaseId, reviewerRole: 'TENANT' } },
    });
    if (existing) throw new BadRequestException('Review already submitted');
    return this.prisma.leaseReview.create({
      data: {
        leaseId,
        agencyId: lease.agencyId,
        reviewerRole: 'TENANT',
        rating: dto.rating,
        comment: dto.comment,
        isPublic: dto.isPublic ?? false,
      },
    });
  }

  async getByTenant(tenantId: string) {
    return this.prisma.leaseReview.findMany({
      where: { lease: { tenantId } },
      orderBy: { createdAt: 'desc' },
    });
  }

  private assertReviewable(lease: any) {
    const terminal = ['EXPIRED', 'TERMINATED'];
    if (!terminal.includes(lease.status))
      throw new BadRequestException('Lease must be expired or terminated');
    const deadline = new Date(lease.updatedAt);
    deadline.setDate(deadline.getDate() + REVIEW_WINDOW_DAYS);
    if (new Date() > deadline)
      throw new BadRequestException('Review window closed (30 days)');
  }
}
