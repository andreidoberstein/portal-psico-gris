import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FinancialService {
  constructor(private prisma: PrismaService) {}

  async getDashboardMetrics(month: number, year: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const appointments = await this.prisma.appointment.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    const realized = appointments
      .filter((a) => a.paymentStatus === 'PAID')
      .reduce((sum, a) => sum + a.value, 0);

    const projected = appointments.reduce((sum, a) => sum + a.value, 0);

    const goal = await this.prisma.financialGoal.findFirst({
      where: {
        type: 'MONTHLY',
        month: month,
        year: year,
      },
    });

    // Semester data (Jan-Jun or Jul-Dec)
    const isFirstSemester = month <= 6;
    const semiStart = new Date(year, isFirstSemester ? 0 : 6, 1);
    const semiEnd = new Date(year, isFirstSemester ? 5 : 11, isFirstSemester ? 30 : 31, 23, 59, 59, 999);

    const semiAppointments = await this.prisma.appointment.findMany({
      where: { date: { gte: semiStart, lte: semiEnd } }
    });

    const semiRealized = semiAppointments.filter(a => a.paymentStatus === 'PAID').reduce((sum, a) => sum + a.value, 0);
    const semiProjected = semiAppointments.reduce((sum, a) => sum + a.value, 0);

    // Annual data
    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31, 23, 59, 59, 999);
    
    const yearAppointments = await this.prisma.appointment.findMany({
      where: { date: { gte: yearStart, lte: yearEnd } }
    });

    const annualRealized = yearAppointments.filter(a => a.paymentStatus === 'PAID').reduce((sum, a) => sum + a.value, 0);
    const annualProjected = yearAppointments.reduce((sum, a) => sum + a.value, 0);

    const monthlyPerformance = Array.from({ length: 12 }, (_, i) => {
      const m = i + 1;
      const monthPaid = yearAppointments
        .filter(a => a.date.getMonth() === i && a.paymentStatus === 'PAID')
        .reduce((sum, a) => sum + a.value, 0);
      return { month: m, amount: monthPaid };
    });

    return {
      realized,
      projected,
      goal: goal?.amount || 0,
      monthlyPerformance,
      semiRealized,
      semiProjected,
      annualRealized,
      annualProjected
    };
  }

  async getAppointmentsPayments(params: {
    startDate?: Date;
    endDate?: Date;
    status?: string;
    cursor?: string;
    take?: number;
  }) {
    const { startDate, endDate, status, cursor, take = 10 } = params;
    return this.prisma.appointment.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
        paymentStatus: status,
      },
      take: take,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      include: {
        patient: {
          select: { name: true },
        },
      },
      orderBy: { date: 'desc' },
    });
  }

  async updatePayment(id: string, data: { paymentStatus: string; paymentMethod?: string }) {
    return this.prisma.appointment.update({
      where: { id },
      data: {
        ...data,
        paymentDate: data.paymentStatus === 'PAID' ? new Date() : null,
      },
    });
  }

  async upsertGoal(data: { type: string; amount: number; month?: number; year: number }) {
    const existing = await this.prisma.financialGoal.findFirst({
      where: {
        type: data.type,
        month: data.month,
        year: data.year,
      },
    });

    if (existing) {
      return this.prisma.financialGoal.update({
        where: { id: existing.id },
        data: { amount: data.amount },
      });
    }

    return this.prisma.financialGoal.create({
      data,
    });
  }
}
