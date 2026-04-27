import { Injectable, Logger } from '@nestjs/common';
import { WhatsAppProvider } from './whatsapp.provider';
import axios from 'axios';

@Injectable()
export class ZApiWhatsAppProvider implements WhatsAppProvider {
  private readonly logger = new Logger(ZApiWhatsAppProvider.name);
  private readonly baseUrl = process.env.WHATSAPP_GATEWAY_URL;
  private readonly securityToken = process.env.WHATSAPP_SECURITY_TOKEN;

  async sendMessage(to: string, message: string): Promise<void> {
    if (!this.baseUrl) {
      this.logger.warn(`[WhatsApp Mock] Sending text to ${to}: ${message}`);
      return;
    }

    if (!this.securityToken) {
      this.logger.error('CRITICAL: WHATSAPP_SECURITY_TOKEN is not defined in .env');
      return;
    }
    
    try {
      this.logger.debug(`Sending message to ${this.formatPhone(to)} using security token starting with: ${this.securityToken.slice(0, 4)}...`);
      
      await axios.post(`${this.baseUrl}/send-text`, {
        phone: this.formatPhone(to),
        message: message
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Client-Token': this.securityToken // Note: Capitalized Client-Token
        }
      });
    } catch (error) {
      this.logger.error('Error sending Z-API message:', error.response?.data || error.message);
    }
  }

  async sendButtons(to: string, title: string, description: string, buttons: { id: string, label: string }[]): Promise<void> {
    if (!this.baseUrl) {
      this.logger.warn(`[WhatsApp Mock] Sending buttons to ${to}: ${title} - ${description}`);
      return;
    }

    try {
      await axios.post(`${this.baseUrl}/send-button-list`, {
        phone: this.formatPhone(to),
        message: `${title}\n\n${description}`,
        buttonList: buttons.map(b => ({
          id: b.id,
          label: b.label
        }))
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Client-Token': this.securityToken
        }
      });
    } catch (error) {
      this.logger.warn('Failed to send buttons/list, falling back to text message...');
      const fallbackMessage = `*${title}*\n\n${description}\n\nResponda *Sim* para confirmar ou *Não* para cancelar.`;
      await this.sendMessage(to, fallbackMessage);
    }
  }

  private formatPhone(phone: string): string {
    const numbers = phone.replace(/\D/g, '');
    if (numbers.length === 11) return `55${numbers}`;
    if (numbers.length === 10) return `55${numbers.slice(0, 2)}9${numbers.slice(2)}`;
    return numbers;
  }
}
