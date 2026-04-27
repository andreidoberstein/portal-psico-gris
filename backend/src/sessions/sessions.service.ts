import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SessionsService {
  constructor(private prisma: PrismaService) {}

  async create(data: { medicalRecordId: string; date?: Date }) {
    return this.prisma.session.create({
      data: {
        medicalRecordId: data.medicalRecordId,
        date: data.date || new Date(),
        status: 'DRAFT',
      },
    });
  }

  async update(id: string, data: any) {
    const session = await this.prisma.session.findUnique({ where: { id } });
    
    if (!session) {
      throw new NotFoundException('Sessão não encontrada');
    }

    if (session.status === 'FINALIZED') {
      throw new ForbiddenException('Não é possível editar uma sessão que já foi finalizada.');
    }

    // Sanitizar os dados: remover campos que não devem ser atualizados manualmente
    // ou que são objetos de relacionamento vindos do frontend
    const { 
      id: _, 
      medicalRecordId: __, 
      medicalRecord: ___, 
      createdAt: ____, 
      updatedAt: _____, 
      ...updateData 
    } = data;

    return this.prisma.session.update({
      where: { id },
      data: updateData,
    });
  }

  async findOne(id: string) {
    return this.prisma.session.findUnique({ 
      where: { id },
      include: {
        medicalRecord: {
          include: {
            patient: {
              select: { name: true }
            }
          }
        }
      }
    });
  }

  async finalize(id: string) {
    return this.prisma.session.update({
      where: { id },
      data: { status: 'FINALIZED' },
    });
  }
}
