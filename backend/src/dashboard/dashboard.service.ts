import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getMetrics() {
    const now = new Date();
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const startOfWeek = new Date();
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // 1. Appointments Count
    const appointmentsToday = await this.prisma.appointment.count({
      where: { date: { gte: startOfDay, lte: endOfDay } }
    });
    const appointmentsWeek = await this.prisma.appointment.count({
      where: { date: { gte: startOfWeek, lte: endOfDay } }
    });
    const appointmentsMonth = await this.prisma.appointment.count({
      where: { date: { gte: startOfMonth, lte: endOfDay } }
    });

    // 2. Revenue (Faturamento Realizado)
    const revenueToday = await this.prisma.appointment.aggregate({
      _sum: { value: true },
      where: { paymentStatus: 'PAID', date: { gte: startOfDay, lte: endOfDay } }
    });
    const revenueWeek = await this.prisma.appointment.aggregate({
      _sum: { value: true },
      where: { paymentStatus: 'PAID', date: { gte: startOfWeek, lte: endOfDay } }
    });
    const revenueMonth = await this.prisma.appointment.aggregate({
      _sum: { value: true },
      where: { paymentStatus: 'PAID', date: { gte: startOfMonth, lte: endOfDay } }
    });

    // 3. Clinical Hours (Worked)
    const hoursToday = await this.prisma.appointment.aggregate({
      _sum: { duration: true },
      where: { date: { gte: startOfDay, lte: endOfDay } }
    });
    const hoursWeek = await this.prisma.appointment.aggregate({
      _sum: { duration: true },
      where: { date: { gte: startOfWeek, lte: endOfDay } }
    });
    const hoursMonth = await this.prisma.appointment.aggregate({
      _sum: { duration: true },
      where: { date: { gte: startOfMonth, lte: endOfDay } }
    });

    // 4. Pending Actions
    const pendingSessions = await this.prisma.session.count({
      where: { status: 'DRAFT' }
    });
    const pendingPayments = await this.prisma.appointment.count({
      where: { paymentStatus: 'PENDING', date: { lt: startOfDay } }
    });

    // 5. Current Month Goal
    const goal = await this.prisma.financialGoal.findFirst({
      where: { type: 'MONTHLY', month: now.getMonth() + 1, year: now.getFullYear() }
    });

    // 6. Today's Agenda
    const todaysAgenda = await this.prisma.appointment.findMany({
      where: { date: { gte: startOfDay, lte: endOfDay } },
      include: { patient: { select: { id: true, name: true } } },
      orderBy: { date: 'asc' }
    });

    // 7. Birthdays of the Month
    const currentMonth = now.getMonth() + 1;
    const birthdays = await this.prisma.$queryRaw`
      SELECT id, name, "birthDate"
      FROM "Patient"
      WHERE EXTRACT(MONTH FROM "birthDate") = ${currentMonth}
      ORDER BY EXTRACT(DAY FROM "birthDate") ASC
    ` as any[];

    const quotes = [
      "A cura é um processo, não um destino.",
      "Onde há escuta, há transformação.",
      "Cada sessão é uma semente de autoconhecimento.",
      "A empatia é a ponte que une dois mundos.",
      "O silêncio do terapeuta é o espaço onde a alma do paciente fala.",
      "Conheça todas as teorias, domine todas as técnicas, mas ao tocar uma alma humana, seja apenas outra alma humana.",
      "Sua visão se tornará clara somente quando você puder olhar para o seu próprio coração."
    ];

    return {
      kpis: {
        appointments: { today: appointmentsToday, week: appointmentsWeek, month: appointmentsMonth },
        revenue: { 
          today: revenueToday._sum.value || 0, 
          week: revenueWeek._sum.value || 0, 
          month: revenueMonth._sum.value || 0 
        },
        hours: { 
          today: (hoursToday._sum.duration || 0) / 60, 
          week: (hoursWeek._sum.duration || 0) / 60, 
          month: (hoursMonth._sum.duration || 0) / 60 
        },
        pending: { today: pendingSessions + pendingPayments, total: pendingSessions + pendingPayments }
      },
      todaysAppointments: {
        count: todaysAgenda.length,
        presencial: todaysAgenda.filter(a => a.type === 'IN-PERSON').length,
        online: todaysAgenda.filter(a => a.type === 'ONLINE').length,
      },
      pendingActions: {
        sessions: pendingSessions,
        payments: pendingPayments,
      },
      monthlyRevenue: {
        amount: revenueMonth._sum.value || 0,
        goal: goal?.amount || 0,
      },
      quote: quotes[Math.floor(Math.random() * quotes.length)],
      upcomingAppointments: todaysAgenda.map(a => ({
        id: a.id,
        patientId: a.patientId,
        time: a.date.getHours().toString().padStart(2, '0') + ':' + a.date.getMinutes().toString().padStart(2, '0'),
        patientName: a.patient.name,
        typeLabel: a.type === 'ONLINE' ? 'Terapia Individual (Online)' : 'Terapia Individual (Presencial)',
        duration: `${a.duration} min`
      })),
      upcomingBirthdays: birthdays.map(p => ({
        id: p.id,
        name: p.name,
        date: p.birthDate,
        day: new Date(p.birthDate).getDate()
      }))
    };
  }
}
