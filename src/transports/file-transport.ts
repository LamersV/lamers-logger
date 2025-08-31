import { LogConfig, LogLevelType, LogTransport } from '../types';
import { safeStringify } from '../utils/json-utils';
import { saveFile } from '../utils/save-file';

/**
 * Transporte para salvar logs em arquivo.
 * Permite salvar mensagens em arquivos com rotação.
 */
export class FileTransport implements LogTransport {
  private config: LogConfig;

  /**
   * Cria um novo transporte para arquivos.
   * @param config Configuração do logger
   */
  constructor(config: LogConfig) {
    this.config = config;
  }

  /**
   * Registra uma mensagem de log em arquivo.
   * @param level Nível do log
   * @param message Mensagem principal
   * @param metadata Dados adicionais
   */
  log(level: LogLevelType, message: string, metadata: Record<string, any> = {}): void {
    if (!this.config.saveOnFile) return;

    // Formata a mensagem para escrita no arquivo
    let logText = '';

    // Adiciona timestamp
    if (metadata.timestamp) {
      logText += `[${metadata.timestamp}]`;
    }

    // Adiciona nível
    logText += `[${level.toUpperCase()}]`;

    // Adiciona nome do logger
    if (this.config.name) {
      logText += `[${this.config.name.toUpperCase()}]`;
    }

    // Adiciona a mensagem
    logText += ` ${message}`;

    // Adiciona metadados como JSON
    const metaCopy = { ...metadata };
    delete metaCopy.timestamp; // Remove timestamp para não duplicar

    if (Object.keys(metaCopy).length > 0) {
      if (metaCopy.error instanceof Error) {
        const err = metaCopy.error;
        metaCopy.error = {
          name: err.name,
          message: err.message
        };

        if (this.config.showStackOnError && err.stack) {
          metaCopy.error.stack = err.stack;
        }

        if (err.cause) {
          metaCopy.error.cause = err.cause;
        }
      }

      logText += ` ${safeStringify(metaCopy)}`;
    }

    // Salva no arquivo principal
    saveFile(this.config, logText);

    // Se for nível de erro e configurado para salvar erros separadamente
    if (level === 'error' && this.config.saveOnError) {
      saveFile(this.config, logText, 'error');
    }
  }
}