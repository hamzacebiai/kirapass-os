jest.mock('../../common/request-context', () => ({
  getRequestContext: () => ({ agencyId: 'agency-1', userId: 'user-1', role: 'AGENCY_OWNER' }),
}));

import { Test } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { LeaseService } from './lease.service';
import { TenantPrismaService } from '../../common/prisma/tenant-prisma.service';

const prisma = {
  lease: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    create: jest.fn(),
  },
  unit: { findFirst: jest.fn() },
  rentSchedule: { createMany: jest.fn() },
};

describe('LeaseService', () => {
  let service: LeaseService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [LeaseService, { provide: TenantPrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(LeaseService);
    jest.clearAllMocks();
  });

  it('happy: getById returns owned entity', async () => {
    prisma.lease.findFirst.mockResolvedValue({ id: 'l1', agencyId: 'agency-1' });
    await expect(service.getById('l1')).resolves.toMatchObject({ id: 'l1' });
  });

  it('fail: getById throws NotFound when missing', async () => {
    prisma.lease.findFirst.mockResolvedValue(null);
    await expect(service.getById('nope')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('edge: list returns empty array when no records', async () => {
    prisma.lease.findMany.mockResolvedValue([]);
    await expect(service.list()).resolves.toEqual([]);
  });

  it('workflow: activate moves DRAFT to ACTIVE', async () => {
    prisma.lease.findFirst.mockResolvedValue({ id: 'l1', agencyId: 'agency-1', status: 'DRAFT' });
    prisma.lease.update.mockResolvedValue({ id: 'l1', status: 'ACTIVE' });
    const result = await service.activate('l1');
    expect(result.status).toBe('ACTIVE');
  });

  it('workflow: activate throws if not DRAFT', async () => {
    prisma.lease.findFirst.mockResolvedValue({ id: 'l1', agencyId: 'agency-1', status: 'ACTIVE' });
    await expect(service.activate('l1')).rejects.toBeInstanceOf(BadRequestException);
  });

  it('workflow: terminate from ACTIVE succeeds', async () => {
    prisma.lease.findFirst.mockResolvedValue({ id: 'l1', agencyId: 'agency-1', status: 'ACTIVE' });
    prisma.lease.update.mockResolvedValue({ id: 'l1', status: 'TERMINATED' });
    const result = await service.terminate('l1');
    expect(result.status).toBe('TERMINATED');
  });

  it('auto-schedule: creates one PENDING schedule per month (inclusive)', async () => {
    prisma.unit.findFirst.mockResolvedValue({ id: 'unit-1', agencyId: 'agency-1' });
    prisma.lease.create.mockResolvedValue({ id: 'lease-1', tenantId: null });
    await service.create({
      unitId: 'unit-1',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      rentAmount: 15000,
    });
    expect(prisma.rentSchedule.createMany).toHaveBeenCalledTimes(1);
    const data = prisma.rentSchedule.createMany.mock.calls[0][0].data;
    expect(data).toHaveLength(12);
    expect(data[0].amount).toBe(15000);
    expect(data[0].leaseId).toBe('lease-1');
    expect(data[0].agencyId).toBe('agency-1');
    expect(new Date(data[0].dueDate).getMonth()).toBe(7); // August
    expect(new Date(data[0].dueDate).getFullYear()).toBe(2026);
    expect(new Date(data[11].dueDate).getMonth()).toBe(6); // July
    expect(new Date(data[11].dueDate).getFullYear()).toBe(2027);
  });

  it('auto-schedule: single-month term → one schedule', async () => {
    prisma.unit.findFirst.mockResolvedValue({ id: 'unit-1', agencyId: 'agency-1' });
    prisma.lease.create.mockResolvedValue({ id: 'lease-2', tenantId: null });
    await service.create({
      unitId: 'unit-1',
      startDate: '2026-08-01',
      endDate: '2026-08-31',
      rentAmount: 9000,
    });
    expect(prisma.rentSchedule.createMany.mock.calls[0][0].data).toHaveLength(1);
  });
});
