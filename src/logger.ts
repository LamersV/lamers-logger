import {
  LogColor,
  LogConfig,
  LogLevelConfig,
  LogLevelType,
  LogTransport,
  LogMetadata,
  FileType
} from './types';
import { clearFile } from './utils/save-file';
import { dateFormatted } from './utils/date-format';
import { ConsoleTransport } from './transports/console-transport';
import { FileTransport } from './transports/file-transport';

/**
 * Configurações padrão do logger
 */
const DEFAULT_CONFIG: LogConfig = {
  name: null,
  datetime: true,
  saveOnFile: true,
  saveOnError: true,
  filename: 'server',
  errorFilename: 'error',
  outputPath: './logs',
  format: 'text',
  maxFileSize: 1024 * 1024 * 5,  // 5MB
  fileLimit: 5,
  showStackOnError: false,
  minLevel: 'info'
};

/**
 * Níveis de log padrão
 */
const DEFAULT_LEVELS: LogLevelConfig = {
  'error': { label: 'ERROR', color: LogColor.RED, value: 0 },
  'warn': { label: 'WARN', color: LogColor.YELLOW, value: 1 },
  'info': { label: 'INFO', color: LogColor.BLUE, value: 2 },
  'debug': { label: 'DEBUG', color: LogColor.GREEN, value: 3 },
  'trace': { label: 'TRACE', color: LogColor.CYAN, value: 4 }
};

/**
 * Classe responsável por gerenciar logs customizados.
 * Implementa uma API fluente e suporte para múltiplos transportes.
 */
export class CustomLogger {
  private config: LogConfig;
  private levels: LogLevelConfig;
  private transports: LogTransport[] = [];

  /**
   * Cria uma nova instância do logger.
   * @param config Configurações customizadas
   */
  constructor(config?: LogConfig) {
    this.config = { ...DEFAULT_CONFIG, ...(config || {}) };
    this.levels = { ...DEFAULT_LEVELS };

    // Adiciona transportes padrão
    this.addTransport(
      new ConsoleTransport(
        this.levels,
        this.config.datetime,
        this.config.name,
        this.config.showStackOnError
      )
    );

    if (this.config.saveOnFile) {
      this.addTransport(new FileTransport(this.config));
    }
  }

  /**
   * Adiciona um novo transporte ao logger.
   * @param transport O transporte a ser adicionado
   * @returns A instância do logger para encadeamento
   */
  addTransport(transport: LogTransport): CustomLogger {
    this.transports.push(transport);
    return this;
  }

  /**
   * Remove todos os transportes.
   * @returns A instância do logger para encadeamento
   */
  clearTransports(): CustomLogger {
    this.transports = [];
    return this;
  }

  /**
   * Configura o logger.
   * @param config Novas configurações
   * @returns A instância do logger para encadeamento
   */
  configure(config: Partial<LogConfig>): CustomLogger {
    this.config = { ...this.config, ...config };
    return this;
  }

  /**
   * Método interno para criar metadados do log.
   * @param message Mensagem principal
   * @param args Argumentos adicionais
   * @returns Objeto com metadados formatados
   */
  private createMetadata(message: any, ...args: any[]): LogMetadata {
    const metadata: LogMetadata = {};

    // Adicionar timestamp
    if (this.config.datetime) {
      metadata.timestamp = dateFormatted();
    }

    // Processar argumentos adicionais
    if (args.length > 0) {
      // Se for único argumento que é um objeto, é considerado metadata
      if (args.length === 1 && typeof args[0] === 'object' && !(args[0] instanceof Error)) {
        Object.assign(metadata, args[0]);
      }
      // Se for erro como primeiro argumento
      else if (args.length >= 1 && args[0] instanceof Error) {
        metadata.error = args[0];

        // Adicionar outros argumentos como metadata adicional
        if (args.length > 1) {
          for (let i = 1; i < args.length; i++) {
            if (typeof args[i] === 'object' && args[i] !== null) {
              Object.assign(metadata, args[i]);
            }
            else {
              metadata[`arg${i}`] = args[i];
            }
          }
        }
      }
      // Outros casos, adiciona como args
      else {
        args.forEach((arg, i) => {
          if (typeof arg === 'object' && arg !== null) {
            Object.assign(metadata, arg);
          }
          else {
            metadata[`arg${i}`] = arg;
          }
        });
      }
    }

    return metadata;
  }

  /**
   * Método genérico para registrar mensagens de log.
   * @param level Nível do log
   * @param message Mensagem principal
   * @param args Argumentos adicionais
   * @returns A instância do logger para encadeamento
   */
  private log(level: LogLevelType, message: any, ...args: any[]): CustomLogger {
    // Verificar se o nível deve ser registrado com base no nível mínimo configurado
    const minLevelValue = this.levels[this.config.minLevel || 'info'].value;
    const currentLevelValue = this.levels[level].value;

    if (currentLevelValue > minLevelValue) {
      return this;
    }

    let msg = String(message);
    // Se a mensagem for um erro, extrair a mensagem de erro
    if (message instanceof Error && message.message) {
      msg = message.message;
    }

    const metadata = this.createMetadata(msg, ...args);

    // Enviar para todos os transportes
    this.transports.forEach(transport => {
      transport.log(level, msg, metadata);
    });

    return this;
  }

  /**
   * Registra uma mensagem no nível "error".
   * @param message Mensagem ou erro a ser registrado
   * @param args Argumentos adicionais
   * @returns A instância do logger para encadeamento
   */
  error(message: any, ...args: any[]): CustomLogger {
    return this.log('error', message, ...args);
  }

  /**
   * Registra uma mensagem no nível "warn".
   * @param message Mensagem a ser registrada
   * @param args Argumentos adicionais
   * @returns A instância do logger para encadeamento
   */
  warn(message: any, ...args: any[]): CustomLogger {
    return this.log('warn', message, ...args);
  }

  /**
   * Registra uma mensagem no nível "info".
   * @param message Mensagem a ser registrada
   * @param args Argumentos adicionais
   * @returns A instância do logger para encadeamento
   */
  info(message: any, ...args: any[]): CustomLogger {
    return this.log('info', message, ...args);
  }

  /**
   * Registra uma mensagem no nível "debug".
   * @param message Mensagem a ser registrada
   * @param args Argumentos adicionais
   * @returns A instância do logger para encadeamento
   */
  debug(message: any, ...args: any[]): CustomLogger {
    return this.log('debug', message, ...args);
  }

  /**
   * Registra uma mensagem no nível "trace".
   * @param message Mensagem a ser registrada
   * @param args Argumentos adicionais
   * @returns A instância do logger para encadeamento
   */
  trace(message: any, ...args: any[]): CustomLogger {
    return this.log('trace', message, ...args);
  }

  /**
   * Define o nível mínimo de log.
   * @param level Nível mínimo a ser registrado
   * @returns A instância do logger para encadeamento
   */
  setLevel(level: LogLevelType): CustomLogger {
    this.config.minLevel = level;
    return this;
  }

  /**
   * Define o nome do logger.
   * @param name Nome do logger
   * @returns A instância do logger para encadeamento
   */
  setName(name: string): CustomLogger {
    this.config.name = name;
    return this;
  }

  /**
   * Limpa o conteúdo dos arquivos de log.
   * @param type Tipo de arquivo a ser limpo ('log' ou 'error')
   * @returns A instância do logger para encadeamento
   */
  clear(type: FileType = 'log'): CustomLogger {
    clearFile(this.config, type);
    return this;
  }
}

/**
 * Instância padrão do logger.
 */
export const Logger = new CustomLogger();