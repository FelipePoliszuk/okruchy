import { CONCEPTS } from './concepts';
import { EXAMPLES } from './examples';

export type { Category, CustomWord, Lang, Word } from './types';
import type { Category, Lang, Word } from './types';

export const LANG_CODES: Lang[] = ['es', 'en', 'pl'];

/** Voz para leer cada idioma. Para el castellano se prefiere una voz latinoamericana. */
export const LANGUAGES: Record<Lang, { speech: string }> = {
  es: { speech: 'es-US' },
  en: { speech: 'en-US' },
  pl: { speech: 'pl-PL' },
};

/**
 * Orden en que se presentan las categorías, de lo más útil a lo menos urgente.
 * Nivel 1 es lo básico; nivel 2 se activa en Ajustes cuando lo básico ya sale.
 */
export const CATEGORIES: { id: Category; level: 0 | 1 | 2 }[] = [
  { id: 'mias', level: 0 },
  { id: 'saludos', level: 1 },
  { id: 'preguntas', level: 1 },
  { id: 'numeros', level: 1 },
  { id: 'colores', level: 1 },
  { id: 'dias', level: 1 },
  { id: 'comida', level: 1 },
  { id: 'familia', level: 1 },
  { id: 'lugares', level: 1 },
  { id: 'verbos', level: 1 },
  { id: 'adjetivos', level: 1 },
  { id: 'frases', level: 2 },
  { id: 'clima', level: 2 },
  { id: 'ropa', level: 2 },
  { id: 'cuerpo', level: 2 },
  { id: 'casa', level: 2 },
];

export const BASIC_CATEGORIES: Category[] = CATEGORIES.filter((c) => c.level === 1).map((c) => c.id);

/** Los ids del polaco no llevan prefijo para no perder el progreso guardado por la primera versión. */
const ID_PREFIX: Record<Lang, string> = { pl: '', en: 'en:', es: 'es:' };
const COLUMN: Record<Lang, 0 | 1 | 2> = { es: 0, en: 1, pl: 2 };

/** Las palabras de la app para aprender `target` con los significados en `native`. */
export function builtinWords(target: Lang, native: Lang): Word[] {
  if (target === native) return [];
  const words: Word[] = [];
  for (const c of CATEGORIES) {
    if (c.id === 'mias') continue;
    for (const row of CONCEPTS[c.id]) {
      const [, , , pron, skip] = row;
      if (skip?.includes(target)) continue;
      const term = row[COLUMN[target]];
      const example = EXAMPLES[row[0]];
      words.push({
        id: `${ID_PREFIX[target]}${c.id}:${term}`,
        lang: target,
        term,
        meaning: row[COLUMN[native]],
        category: c.id,
        // La pronunciación escrita sirve solo para hispanohablantes que aprenden polaco.
        pron: target === 'pl' && native === 'es' ? pron : undefined,
        example: example && { text: example[COLUMN[target]], meaning: example[COLUMN[native]] },
      });
    }
  }
  return words;
}

const cache = new Map<Lang, Word[]>();

/** Todas las palabras de la app para quien tiene `native` como idioma, de todos los otros idiomas. */
export function builtinWordsFor(native: Lang): Word[] {
  let words = cache.get(native);
  if (!words) {
    words = LANG_CODES.flatMap((target) => builtinWords(target, native));
    cache.set(native, words);
  }
  return words;
}
