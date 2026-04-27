import { Controller, Get, Post, Body } from '@nestjs/common';
import { DailyFocusService } from './daily-focus.service';

@Controller('daily-focus')
export class DailyFocusController {
  constructor(private readonly dailyFocusService: DailyFocusService) {}

  @Get('today')
  getToday() {
    return this.dailyFocusService.getTodayFocus();
  }

  @Post()
  upsert(@Body() data: { content: string }) {
    return this.dailyFocusService.upsert(data.content);
  }
}
