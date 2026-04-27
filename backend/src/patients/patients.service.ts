import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PatientsService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [total, active, inactive, appointmentsCount] = await Promise.all([
      this.prisma.patient.count(),
      this.prisma.patient.count({ where: { status: 'ACTIVE' } }),
      this.prisma.patient.count({ where: { status: 'INACTIVE' } }),
      this.prisma.appointment.count(),
    ]);

    return { total, active, inactive, appointmentsCount };
  }

  findAll(query: { search?: string; status?: string; take?: number; cursor?: string }) {
    const { search, status, take = 10, cursor } = query;
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    return this.prisma.patient.findMany({
      where,
      take: Number(take),
      skip: cursor ? 1 : 0,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { appointments: true }
        }
      }
    });
  }

  findOne(id: string) {
    return this.prisma.patient.findUnique({
      where: { id },
      include: {
        appointments: {
          orderBy: { date: 'desc' }
        },
      }
    });
  }

  create(data: any) {
    return this.prisma.patient.create({ data });
  }

  update(id: string, data: any) {
    return this.prisma.patient.update({
      where: { id },
      data,
    });
  }

  remove(id: string) {
    return this.prisma.patient.delete({ where: { id } });
  }
}
