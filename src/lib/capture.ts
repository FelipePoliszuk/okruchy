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

/** Las letras propias del polaco delatan el idioma; si no aparecen, se usa el que se está aprendiendo. */
export function guessLang(text: string, fallback: Lang): Lang {
  return /[ąćęłńśźż]/i.test(text) ? 'pl' : fallback;
}
