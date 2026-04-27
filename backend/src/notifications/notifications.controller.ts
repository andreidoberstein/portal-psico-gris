import { Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { ReminderScheduler } from './cron/reminder.scheduler';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly reminderScheduler: ReminderScheduler) {}

  @Post('trigger-reminders')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Force execution of tomorrow reminders' })
  async triggerReminders() {
    await this.reminderScheduler.handleReminderCron();
    return { 
      message: 'Processo de disparos iniciado manualmente!',
      timestamp: new Date().toISOString()
    };
  }
}
