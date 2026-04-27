import { Module } from '@nestjs/common';
import { DailyFocusService } from './daily-focus.service';
import { DailyFocusController } from './daily-focus.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [DailyFocusController],
  providers: [DailyFocusService],
})
export class DailyFocusModule {}
