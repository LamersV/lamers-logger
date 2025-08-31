import { LogColor } from "../types";

/**
 * Formata a data e hora atual para uso em logs.
 * @param format Formato opcional (padrão: ISO)
 * @returns String formatada com data e hora
 */
export function dateFormatted(format: 'iso' | 'locale' | 'simple' = 'simple'): string {
  const date = new Date();

  let formattedDate: string;

  switch (format) {
    case 'iso':
      formattedDate = date.toISOString();
      break;
    case 'locale':
      formattedDate = date.toLocaleString();
      break;
    case 'simple':
      formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
      break;
    default:
      formattedDate = date.toISOString();
  }

  return `${LogColor.GRAY}${formattedDate}${LogColor.RESET}`;
}