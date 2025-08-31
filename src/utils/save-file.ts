import { existsSync, mkdirSync, appendFileSync, truncateSync } from "fs";
import { LogConfig } from "../types";

// TODO: Criar um método de limite para arquivos de log, permitindo criar novos arquivos automaticamente

export type FileType = 'log' | 'error';

export const saveFile = async (config: LogConfig, message: string, type: FileType = 'log') => {
  if (!config.saveOnFile) return;
  if (type === 'error' && !config.saveOnError) return;

  if (!existsSync(config.outputPath!)) mkdirSync(config.outputPath!, { recursive: true });

  const filename = type === 'log' ? config.filename : config.errorFilename;
  const logPath = `${config.outputPath}/${filename}.log`;

  const log = `${message.replace(/\x1b\[\d+m/g, '')}\n`;

  try {
    appendFileSync(logPath, log, { flag: 'a' });
  }
  catch (error) {
    console.error('Error saving log on file', error);
  }
}

export const clearFile = (config: LogConfig, type: FileType = 'log') => {
  if (!config.saveOnFile) return;
  if (type === 'error' && !config.saveOnError) return;

  const filename = type === 'log' ? config.filename : config.errorFilename;
  const logPath = `${config.outputPath}/${filename}.log`;

  if (!existsSync(logPath)) return;

  try {
    truncateSync(logPath);
  }
  catch (error) {
    console.error('Error clearing log file', error);
  }
}