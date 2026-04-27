import { Controller, Get, Post, Patch, Body, Query, Param } from '@nestjs/common';
import { FinancialService } from './financial.service';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';

@ApiTags('financial')
@Controller('financial')
export class FinancialController {
  constructor(private readonly financialService: FinancialService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get financial dashboard metrics' })
  @ApiQuery({ name: 'month', required: true, type: Number })
  @ApiQuery({ name: 'year', required: true, type: Number })
  getDashboard(@Query('month') month: string, @Query('year') year: string) {
    return this.financialService.getDashboardMetrics(Number(month), Number(year));
  }

  @Get('appointments')
  @ApiOperation({ summary: 'Get appointments with payment status' })
  @ApiQuery({ name: 'start', required: false, type: String })
  @ApiQuery({ name: 'end', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'cursor', required: false, type: String })
  @ApiQuery({ name: 'take', required: false, type: Number })
  getAppointments(
    @Query('start') start?: string,
    @Query('end') end?: string,
    @Query('status') status?: string,
    @Query('cursor') cursor?: string,
    @Query('take') take?: string,
  ) {
    const startDate = start ? new Date(start) : undefined;
    const endDate = end ? new Date(end) : undefined;
    return this.financialService.getAppointmentsPayments({
      startDate,
      endDate,
      status,
      cursor,
      take: take ? Number(take) : undefined,
    });
  }

  @Patch('appointments/:id/payment')
  @ApiOperation({ summary: 'Update appointment payment status' })
  updatePayment(
    @Param('id') id: string,
    @Body() data: { paymentStatus: string; paymentMethod?: string },
  ) {
    return this.financialService.updatePayment(id, data);
  }

  @Post('goals')
  @ApiOperation({ summary: 'Create or update financial goal' })
  upsertGoal(@Body() data: { type: string; amount: number; month?: number; year: number }) {
    return this.financialService.upsertGoal(data);
  }
}
