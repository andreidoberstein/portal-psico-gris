export interface WhatsAppProvider {
  sendMessage(to: string, message: string): Promise<void>;
  sendButtons(to: string, title: string, description: string, buttons: { id: string, label: string }[]): Promise<void>;
}

export const WHATS_APP_PROVIDER = 'WHATS_APP_PROVIDER';
