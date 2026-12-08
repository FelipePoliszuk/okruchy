import type { Lang } from '../data/types';

/** Saca comillas y signos que quedan pegados al seleccionar una palabra de un texto. */
export function cleanCapturedText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["'„“”«»‘’(\[]+/, '')
    .replace(/["'„“”«»‘’)\].,;:]+$/, '')
    .trim();
}

/**
 * Adivina el idioma por sus letras propias. Nunca devuelve el idioma nativo:
 * lo que se manda a la app es para aprender. Si no hay pistas, usa el que se está aprendiendo.
 */
export function guessLang(text: string, fallback: Lang, native: Lang): Lang {
  if (/[ąćęłńśźż]/i.test(text) && native !== 'pl') return 'pl';
  if (/[ñáéíóú¿¡]/i.test(text) && native !== 'es') return 'es';
  return fallback;
}
