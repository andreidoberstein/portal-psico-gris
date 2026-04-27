import { Module } from '@nestjs/common';
import { QuickNotesService } from './quick-notes.service';
import { QuickNotesController } from './quick-notes.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [QuickNotesController],
  providers: [QuickNotesService],
})
export class QuickNotesModule {}
