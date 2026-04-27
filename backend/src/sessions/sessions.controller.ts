import { Controller, Get, Post, Body, Patch, Param } from '@nestjs/common';
import { SessionsService } from './sessions.service';

@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post()
  create(@Body() data: { medicalRecordId: string; date?: Date }) {
    return this.sessionsService.create(data);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.sessionsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.sessionsService.update(id, data);
  }

  @Post(':id/finalize')
  finalize(@Param('id') id: string) {
    return this.sessionsService.finalize(id);
  }
}
