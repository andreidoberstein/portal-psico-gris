import { Injectable, Inject, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { WHATS_APP_PROVIDER } from '../providers/whatsapp.provider';
import type { WhatsAppProvider } from '../providers/whatsapp.provider';

@Injectable()
export class ReminderScheduler {
  private readonly logger = new Logger(ReminderScheduler.name);
  private readonly psychPhone = '5551996381477'; // Normalizado

  constructor(
    private prisma: PrismaService,
    @Inject(WHATS_APP_PROVIDER) private whatsApp: WhatsAppProvider,
  ) {}

  @Cron('0 10 * * *') // Every day at 10 AM
  async handleReminderCron() {
    this.logger.debug('Starting daily reminder cron...');
    
    // Day + 1
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const afterTomorrow = new Date(tomorrow);
    afterTomorrow.setDate(afterTomorrow.getDate() + 1);

    const appointments = await this.prisma.appointment.findMany({
      where: {
        date: {
          gte: tomorrow,
          lt: afterTomorrow,
        },
        status: 'SCHEDULED', // Só lembra o que ainda não foi confirmado/cancelado
      },
      include: {
        patient: true,
      },
      orderBy: {
        date: 'asc'
      }
    });

    if (appointments.length === 0) {
      this.logger.debug('No appointments found for tomorrow.');
      return;
    }

    // 1. Send to Patients
    for (const appt of appointments) {
      const time = appt.date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const name = appt.patient.name.split(' ')[0];
      
      this.logger.debug(`Sending reminder to ${name} (${appt.patient.phone})`);
      
      await this.whatsApp.sendButtons(
        appt.patient.phone,
        'Confirmação de Sessão 🗓️',
        `Olá, ${name}! Confirmamos sua sessão amanhã às ${time}? Escolha uma opção abaixo:`,
        [
          { id: `CONFIRM_${appt.id}`, label: 'Confirmar' },
          { id: `CANCEL_${appt.id}`, label: 'Cancelar' }
        ]
      );
    }

    // 2. Send Summary to Psychologist
    const listText = appointments
      .map(a => `- ${a.date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}: ${a.patient.name}`)
      .join('\n');

    await this.whatsApp.sendMessage(
      this.psychPhone,
      `Olá, Dra. Gris! Estes são os seus agendamentos para amanhã:\n\n${listText}`
    );
  }
}
