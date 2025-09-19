import { Injectable } from '@nestjs/common';
import { IAppService } from '@waha/apps/app_sdk/services/IAppService';
import { App } from '@waha/apps/app_sdk/dto/app.dto';
import { WhatsappSession } from '@waha/core/abc/session.abc';
import { WAHAEvents } from '@waha/structures/enums.dto';
import { populateSessionInfo } from '@waha/core/abc/manager.abc';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import axios from 'axios';
import { SecretarAIConfig } from '../dto/config.dto';

@Injectable()
export class SecretarAIService implements IAppService {
  constructor(
    @InjectPinoLogger('SecretarAIService')
    protected logger: PinoLogger,
  ) {}

  validate(app: App<SecretarAIConfig>): void {
    if (!app.config.webhookUrl) {
      throw new Error('webhookUrl é obrigatório para o SecretarAI');
    }
  }

  async beforeCreated(app: App<SecretarAIConfig>): Promise<void> {
    this.logger.info(`SecretarAI criado para sessão ${app.session}`);
  }

  async beforeEnabled(savedApp: App<SecretarAIConfig>, newApp: App<SecretarAIConfig>): Promise<void> {
    this.logger.info(`SecretarAI habilitado para sessão ${newApp.session}`);
  }

  async beforeDisabled(savedApp: App<SecretarAIConfig>, newApp: App<SecretarAIConfig>): Promise<void> {
    this.logger.info(`SecretarAI desabilitado para sessão ${savedApp.session}`);
  }

  async beforeUpdated(savedApp: App<SecretarAIConfig>, newApp: App<SecretarAIConfig>): Promise<void> {
    this.logger.info(`SecretarAI atualizado para sessão ${newApp.session}`);
  }

  async beforeDeleted(app: App<SecretarAIConfig>): Promise<void> {
    this.logger.info(`SecretarAI deletado da sessão ${app.session}`);
  }

  async beforeSessionStart(app: App<SecretarAIConfig>, session: WhatsappSession): Promise<void> {
    this.logger.info(`Configurando eventos do SecretarAI para sessão ${session.name}`);
    
    // Lista de TODOS os eventos do WhatsApp
    const allEvents = [
      WAHAEvents.MESSAGE,
      WAHAEvents.MESSAGE_ANY,
      WAHAEvents.MESSAGE_ACK,
      WAHAEvents.MESSAGE_REACTION,
      WAHAEvents.MESSAGE_EDITED,
      WAHAEvents.MESSAGE_REVOKED,
      WAHAEvents.MESSAGE_WAITING,
      WAHAEvents.SESSION_STATUS,
      WAHAEvents.GROUP_JOIN,
      WAHAEvents.GROUP_LEAVE,
      WAHAEvents.PRESENCE_UPDATE,
      WAHAEvents.ENGINE_EVENT,
    ];

    // Registra para escutar todos os eventos
    for (const event of allEvents) {
      const obs$ = session.getEventObservable(event);
      obs$.subscribe(async (payload) => {
        try {
          const data = populateSessionInfo(event, session)(payload);
          await this.sendEventToWebhook(app, data);
        } catch (error) {
          this.logger.error(`Erro ao enviar evento ${event} para SecretarAI: ${error.message}`);
        }
      });
      this.logger.debug(`Evento '${event}' registrado para SecretarAI`);
    }
    
    this.logger.info(`SecretarAI configurado com sucesso para ${allEvents.length} eventos`);
  }

  private async sendEventToWebhook(app: App<SecretarAIConfig>, eventData: any): Promise<void> {
    const headers: any = {
      'Content-Type': 'application/json',
      'X-App-Id': app.id,
      'X-Session': app.session,
      'X-App-Name': 'secretarai',
      'User-Agent': 'WAHA-SecretarAI/1.0',
    };

    // Adiciona token de autenticação se configurado
    if (app.config.token) {
      headers['Authorization'] = `Bearer ${app.config.token}`;
    }

    try {
      const response = await axios.post(app.config.webhookUrl, eventData, {
        headers,
        timeout: 15000, // 15 segundos de timeout
        maxRedirects: 3,
      });

      this.logger.debug(
        `Evento ${eventData.event} enviado com sucesso para SecretarAI: ${response.status}`,
      );
    } catch (error) {
      this.logger.error(
        `Erro ao enviar webhook para SecretarAI: ${error.message}`,
        {
          event: eventData.event,
          session: eventData.session,
          url: app.config.webhookUrl,
          error: error.response?.data || error.message,
        },
      );
      throw error;
    }
  }
}
