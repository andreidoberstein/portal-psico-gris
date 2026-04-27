import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DailyFocusService {
  constructor(private prisma: PrismaService) {}

  async getTodayFocus() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.prisma.dailyFocus.findUnique({
      where: { date: today }
    });
  }

  async upsert(content: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.prisma.dailyFocus.upsert({
      where: { date: today },
      update: { content },
      create: { content, date: today }
    });
  }
}
