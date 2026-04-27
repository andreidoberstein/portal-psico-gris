import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AppointmentsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.appointment.findMany({
      orderBy: { date: 'asc' },
      include: { patient: true }
    });
  }

  findTodaysAppointments() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    return this.prisma.appointment.findMany({
      where: {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        }
      },
      include: {
        patient: {
          select: { name: true }
        }
      },
      orderBy: { date: 'asc' }
    });
  }

  create(data: any) {
    return this.prisma.appointment.create({ data });
  }

  update(id: string, data: any) {
    return this.prisma.appointment.update({
      where: { id },
      data,
    });
  }

  remove(id: string) {
    return this.prisma.appointment.delete({ where: { id } });
  }
}
