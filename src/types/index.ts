
/**
 * Cores disponíveis para formatação de logs no console.
 */
export enum LogColor {
  BLACK = '\x1b[30m',
  RED = '\x1b[31m',
  GREEN = '\x1b[32m',
  YELLOW = '\x1b[33m',
  BLUE = '\x1b[34m',
  MAGENTA = '\x1b[35m',
  CYAN = '\x1b[36m',
  WHITE = '\x1b[37m',
  GRAY = '\x1b[90m',
  RESET = '\x1b[0m',
}

/**
 * Níveis de log disponíveis.
 */
export type LogLevelType = 'error' | 'warn' | 'info' | 'debug' | 'trace';

/**
 * Configuração para cada nível de log.
 */
export interface LogLevelConfig {
  [key: string]: {
    label: string;
    color: LogColor;
    value: number;
  };
}

/**
 * Tipo para formatos de saída de log.
 */
export type LogFormat = 'json' | 'text';

/**
 * Configurações do logger.
 */
export interface LogConfig {
  /** Nome do logger (identificador) */
  name?: string | null;
  /** Incluir data e hora nos logs */
  datetime?: boolean;
  /** Salvar logs em arquivo */
  saveOnFile?: boolean;
  /** Salvar erros em arquivo separado */
  saveOnError?: boolean;
  /** Nome do arquivo de log padrão */
  filename?: string;
  /** Nome do arquivo de log para erros */
  errorFilename?: string;
  /** Diretório de saída dos logs */
  outputPath?: string;
  /** Formato dos logs (json ou texto) */
  format?: LogFormat;
  /** Tamanho máximo do arquivo em bytes */
  maxFileSize?: number;
  /** Limite de arquivos a manter */
  fileLimit?: number;
  /** Exibir stack trace em erros */
  showStackOnError?: boolean;
  /** Nível mínimo de log */
  minLevel?: LogLevelType;
}

/**
 * Interface para transporte de logs
 */
export interface LogTransport {
  log(level: LogLevelType, message: string, metadata: Record<string, any>): void;
}

/**
 * Tipos de arquivos de log
 */
export type FileType = 'log' | 'error';

/**
 * Formato para metadados de log
 */
export interface LogMetadata {
  timestamp?: string;
  level?: string;
  [key: string]: any;
}