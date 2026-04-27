import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { PatientsModule } from './patients/patients.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AuthModule } from './auth/auth.module';
import { FinancialModule } from './financial/financial.module';
import { NotificationsModule } from './notifications/notifications.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { MedicalRecordsModule } from './medical-records/medical-records.module';
import { SessionsModule } from './sessions/sessions.module';
import { QuickNotesModule } from './quick-notes/quick-notes.module';
import { DailyFocusModule } from './daily-focus/daily-focus.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule, 
    UsersModule, 
    PatientsModule, 
    AppointmentsModule, 
    DashboardModule, 
    AuthModule, 
    FinancialModule,
    NotificationsModule,
    WebhooksModule,
    MedicalRecordsModule,
    SessionsModule,
    QuickNotesModule,
    DailyFocusModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
