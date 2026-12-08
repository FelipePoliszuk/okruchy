import { EN_WORDS } from './en';
import { PL_WORDS } from './pl';

export type { Category, Lang, Word } from './types';
import type { Category, Lang, Word } from './types';

export const LANGUAGES: Record<Lang, { label: string; name: string; speech: string }> = {
  pl: { label: 'Polaco', name: 'polaco', speech: 'pl-PL' },
  en: { label: 'Inglés', name: 'inglés', speech: 'en-US' },
};

/**
 * Orden en que se presentan las categorías, de lo más útil a lo menos urgente.
 * Nivel 1 es lo básico; nivel 2 se activa en Ajustes cuando lo básico ya sale.
 */
export const CATEGORIES: { id: Category; label: string; level: 0 | 1 | 2 }[] = [
  { id: 'mias', label: 'Mis palabras', level: 0 },
  { id: 'saludos', label: 'Saludos y cortesía', level: 1 },
  { id: 'preguntas', label: 'Preguntas', level: 1 },
  { id: 'numeros', label: 'Números', level: 1 },
  { id: 'colores', label: 'Colores', level: 1 },
  { id: 'dias', label: 'Días y tiempo', level: 1 },
  { id: 'comida', label: 'Comida y bebida', level: 1 },
  { id: 'familia', label: 'Familia y personas', level: 1 },
  { id: 'lugares', label: 'Lugares y cosas', level: 1 },
  { id: 'verbos', label: 'Verbos', level: 1 },
  { id: 'adjetivos', label: 'Cómo es', level: 1 },
  { id: 'frases', label: 'Frases útiles', level: 2 },
  { id: 'clima', label: 'Clima y estaciones', level: 2 },
  { id: 'ropa', label: 'Ropa', level: 2 },
  { id: 'cuerpo', label: 'El cuerpo', level: 2 },
  { id: 'casa', label: 'En casa', level: 2 },
];

export const BASIC_CATEGORIES: Category[] = CATEGORIES.filter((c) => c.level === 1).map((c) => c.id);

export const BUILTIN_WORDS: Word[] = [...PL_WORDS, ...EN_WORDS];

export function categoryLabel(id: Category): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}
