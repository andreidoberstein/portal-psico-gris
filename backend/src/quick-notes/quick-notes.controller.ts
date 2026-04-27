import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { QuickNotesService } from './quick-notes.service';

@Controller('quick-notes')
export class QuickNotesController {
  constructor(private readonly quickNotesService: QuickNotesService) {}

  @Get()
  findAll() {
    return this.quickNotesService.findAll();
  }

  @Post()
  create(@Body() data: { content: string }) {
    return this.quickNotesService.create(data);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: { content: string }) {
    return this.quickNotesService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.quickNotesService.delete(id);
  }
}
