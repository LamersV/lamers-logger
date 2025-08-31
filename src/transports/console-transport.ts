import { LogColor, LogLevelConfig, LogLevelType, LogTransport } from '../types';

/**
 * Transporte para logs no console.
 * Permite exibir mensagens formatadas no console.
 */
export class ConsoleTransport implements LogTransport {
  private levels: LogLevelConfig;
  private showDateTime: boolean;
  private loggerName: string | null;
  private showStackOnError: boolean;

  /**
   * Cria um novo transporte para console.
   * @param levels Configuração dos níveis de log
   * @param showDateTime Incluir data/hora nos logs
   * @param loggerName Nome do logger
   * @param showStackOnError Exibir stack trace em erros
   */
  constructor(
    levels: LogLevelConfig,
    showDateTime = true,
    loggerName: string | null = null,
    showStackOnError = false
  ) {
    this.levels = levels;
    this.showDateTime = showDateTime;
    this.loggerName = loggerName;
    this.showStackOnError = showStackOnError;
  }

  /**
   * Registra uma mensagem de log no console.
   * @param level Nível do log
   * @param message Mensagem principal
   * @param metadata Dados adicionais
   */
  log(level: LogLevelType, message: string, metadata: Record<string, any> = {}): void {
    const levelConfig = this.levels[level];
    let text = '';

    // Adicionar data e hora
    if (this.showDateTime && metadata.timestamp) {
      text += `[${metadata.timestamp}]`;
    }

    // Adicionar nível do log com cor
    text += `${levelConfig.color}[${levelConfig.label}]${LogColor.RESET}`;

    // Adicionar nome do logger
    if (this.loggerName) {
      text += `[${this.loggerName.toUpperCase()}]`;
    }

    // Adicionar a mensagem
    text += ` ${message}`;

    // Preparar argumentos adicionais
    const formattedMeta = { ...metadata };
    delete formattedMeta.timestamp;

    // Processar metadados para exibição adequada no console
    const consoleArgs = [];

    // Se houver metadados para exibir
    if (Object.keys(formattedMeta).length > 0) {
      // Processar erros especialmente
      if (formattedMeta.error instanceof Error) {
        const err = formattedMeta.error;
        const errObj: Record<string, any> = { name: err.name, message: err.message };

        if (this.showStackOnError && err.stack) {
          errObj.stack = err.stack;
        }

        if (err.cause) {
          errObj.cause = err.cause;
        }

        delete formattedMeta.error;
        consoleArgs.push(errObj);
      }

      if (Object.keys(formattedMeta).length > 0) {
        consoleArgs.push(formattedMeta);
      }
    }

    // Usar o método de console apropriado para cada nível
    switch (level) {
      case 'error':
        console.error(text, ...consoleArgs);
        break;
      case 'warn':
        console.warn(text, ...consoleArgs);
        break;
      case 'debug':
        console.debug(text, ...consoleArgs);
        break;
      case 'trace':
        console.trace(text, ...consoleArgs);
        break;
      case 'info':
      default:
        console.info(text, ...consoleArgs);
        break;
    }
  }
}