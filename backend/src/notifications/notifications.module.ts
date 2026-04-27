import { Module } from '@nestjs/common';
import { ReminderScheduler } from './cron/reminder.scheduler';
import { WHATS_APP_PROVIDER } from './providers/whatsapp.provider';
import { ZApiWhatsAppProvider } from './providers/zapi-whatsapp.provider';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsController } from './notifications.controller';

@Module({
  imports: [PrismaModule],
  controllers: [NotificationsController],
  providers: [
    ReminderScheduler,
    {
      provide: WHATS_APP_PROVIDER,
      useClass: ZApiWhatsAppProvider,
    },
  ],
  exports: [WHATS_APP_PROVIDER],
})
export class NotificationsModule {}
