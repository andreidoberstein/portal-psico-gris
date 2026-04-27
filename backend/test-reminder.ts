import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { ReminderScheduler } from './src/notifications/cron/reminder.scheduler';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const scheduler = app.get(ReminderScheduler);
  
  console.log('--- FORCING REMINDER CRON EXECUTION ---');
  try {
    await scheduler.handleReminderCron();
    console.log('--- EXECUTION FINISHED ---');
  } catch (error) {
    console.error('--- ERROR DURING EXECUTION ---');
    console.error(error);
  } finally {
    await app.close();
  }
}

bootstrap();
