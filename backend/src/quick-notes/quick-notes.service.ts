import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuickNotesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.quickNote.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5
    });
  }

  async create(data: { content: string }) {
    return this.prisma.quickNote.create({
      data: { content: data.content }
    });
  }

  async update(id: string, data: { content: string }) {
    return this.prisma.quickNote.update({
      where: { id },
      data: { content: data.content }
    });
  }

  async delete(id: string) {
    return this.prisma.quickNote.delete({
      where: { id }
    });
  }
}
