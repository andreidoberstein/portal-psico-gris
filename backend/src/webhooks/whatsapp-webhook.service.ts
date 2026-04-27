import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WhatsAppWebhookService {
  private readonly logger = new Logger(WhatsAppWebhookService.name);

  constructor(private prisma: PrismaService) {}

  async processWebhook(payload: any) {
    this.logger.debug(`Processing Z-API webhook type: ${payload.type}`);

    // 1. Resposta de Botão (Z-API format)
    if (payload.type === 'ReceivedButtonListResponse') {
      const buttonId = payload.buttonId;
      if (buttonId) {
        await this.handleAction(buttonId);
        return;
      }
    }

    // 2. Resposta de Texto (Z-API formats: ReceivedMessage ou ReceivedCallback)
    if (payload.type === 'ReceivedMessage' || payload.type === 'ReceivedCallback') {
      const textContext = payload.text?.message;
      if (textContext) {
        const normalized = textContext.toLowerCase().trim();
        this.logger.debug(`Normalized text received: "${normalized}" from ${payload.phone}`);
        
        if (normalized === 'sim' || normalized === 'confirmar') {
          await this.handleTextAction(payload.phone, 'CONFIRM');
        } else if (normalized === 'não' || normalized === 'nao' || normalized === 'cancelar') {
          await this.handleTextAction(payload.phone, 'CANCEL');
        }
      }
    }
  }

  private async handleAction(buttonId: string) {
    const [action, appointmentId] = buttonId.split('_');
    if (!appointmentId) return;

    const status = action === 'CONFIRM' ? 'CONFIRMED' : action === 'CANCEL' ? 'CANCELLED' : null;
    if (!status) return;

    try {
      await this.prisma.appointment.update({
        where: { id: appointmentId },
        data: { status }
      });
      this.logger.log(`Appointment ${appointmentId} updated to ${status} via Z-API button.`);
    } catch (error) {
      this.logger.error(`Failed to update appointment ${appointmentId}: ${error.message}`);
    }
  }

  private async handleTextAction(phone: string, action: 'CONFIRM' | 'CANCEL') {
    const cleanIncomingPhone = phone.replace(/\D/g, '');
    const incomingSuffix = cleanIncomingPhone.slice(-7);
    
    // Filtro de data: Amplo para amanhã (considerando fusos horários)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0,0,0,0);
    const nextDay = new Date(tomorrow);
    nextDay.setDate(nextDay.getDate() + 1);

    this.logger.debug(`Searching for appointments between ${tomorrow.toISOString()} and ${nextDay.toISOString()}`);

    // Buscamos todos os agendamentos de amanhã
    const appointments = await this.prisma.appointment.findMany({
      where: {
        date: { gte: tomorrow, lt: nextDay },
        status: 'SCHEDULED'
      },
      include: { patient: true }
    });

    // Filtramos no código comparando apenas os dígitos numéricos
    const appointment = appointments.find(a => {
      const dbPhoneClean = a.patient.phone.replace(/\D/g, '');
      return dbPhoneClean.endsWith(incomingSuffix);
    });

    if (appointment) {
      const status = action === 'CONFIRM' ? 'CONFIRMED' : 'CANCELLED';
      await this.prisma.appointment.update({
        where: { id: appointment.id },
        data: { status }
      });
      this.logger.log(`[SUCCESS] Appointment ${appointment.id} updated to ${status} for patient ${phone}`);
    } else {
      this.logger.warn(`No scheduled appointment found for tomorrow for phone ending in ${incomingSuffix}`);
    }
  }
}
