import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MedicalRecordsService {
  constructor(private prisma: PrismaService) {}

  async findOrCreateByPatient(patientId: string) {
    let record = await this.prisma.medicalRecord.findUnique({
      where: { patientId },
      include: {
        sessions: {
          orderBy: { date: 'desc' },
        },
      },
    });

    if (!record) {
      record = await this.prisma.medicalRecord.create({
        data: { patientId },
        include: {
          sessions: true,
        },
      });
    }

    return record;
  }
}
