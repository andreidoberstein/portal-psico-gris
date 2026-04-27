import { Controller, Post, Body, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { WhatsAppWebhookService } from './whatsapp-webhook.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Webhooks')
@Controller('webhooks/whatsapp')
export class WhatsAppWebhookController {
  private readonly logger = new Logger(WhatsAppWebhookController.name);

  constructor(private readonly whatsappWebhookService: WhatsAppWebhookService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Receive and process WhatsApp events from Gateway' })
  async handleWebhook(@Body() payload: any) {
    this.logger.log('--- CHAMADA DE WEBHOOK RECEBIDA! ---');
    this.logger.debug(`Payload: ${JSON.stringify(payload)}`);
    
    // Processamento assíncrono
    this.whatsappWebhookService.processWebhook(payload);
    return { status: 'Received' };
  }
}
