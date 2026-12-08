import type { Word } from '../data/words';
import type { Direction } from './srs';

/**
 * Corrección flexible de respuestas escritas.
 *
 * - exact: igual a una respuesta válida (sin contar mayúsculas, signos ni lo que va entre paréntesis).
 * - accents: igual salvo acentos o letras especiales (por ejemplo "dziekuje" por "dziękuję").
 * - typo: a una o dos letras de distancia, según el largo.
 * - wrong: ninguna de las anteriores.
 *
 * Las tres primeras cuentan como acierto.
 */
export type Verdict = 'exact' | 'accents' | 'typo' | 'wrong';

export interface Check {
  verdict: Verdict;
  /** La respuesta válida más parecida a lo que se escribió. */
  expected: string;
}

/** Letras que no se descomponen en letra más acento y hay que mapear a mano. */
const SPECIAL: Record<string, string> = { ł: 'l', ß: 'ss', ø: 'o', æ: 'ae', œ: 'oe' };

export function normalize(text: string, stripAccents: boolean): string {
  let t = text.toLowerCase().replace(/\([^)]*\)/g, ' ');
  if (stripAccents) {
    t = t
      .replace(/[łßøæœ]/g, (c) => SPECIAL[c])
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
  }
  return t
    .replace(/[¿?¡!.,;:…"«»]/g, ' ')
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** "hola / chau (informal)" se puede contestar con "hola" o con "chau". */
export function alternatives(text: string): string[] {
  return text
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function distance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

function tolerance(length: number): number {
  if (length <= 3) return 0;
  if (length <= 7) return 1;
  return 2;
}

/**
 * Todas las respuestas que se aceptan para una pregunta.
 * Si se pregunta "¿cómo se dice baño?", vale cualquier palabra de la lista con ese mismo significado.
 */
export function acceptedAnswers(word: Word, direction: Direction, words: Word[]): string[] {
  if (direction === 'term-es') return alternatives(word.meaning);
  const meaning = normalize(word.meaning, true);
  const same = words.filter((w) => w.lang === word.lang && normalize(w.meaning, true) === meaning);
  return [...new Set([word.term, ...same.map((w) => w.term)].flatMap(alternatives))];
}

export function checkTyped(input: string, accepted: string[]): Check {
  const raw = normalize(input, false);
  const plain = normalize(input, true);
  if (!plain) return { verdict: 'wrong', expected: accepted[0] ?? '' };

  for (const a of accepted) if (normalize(a, false) === raw) return { verdict: 'exact', expected: a };
  for (const a of accepted) if (normalize(a, true) === plain) return { verdict: 'accents', expected: a };

  let best: { a: string; d: number } | null = null;
  for (const a of accepted) {
    const d = distance(plain, normalize(a, true));
    if (!best || d < best.d) best = { a, d };
  }
  if (best && best.d <= tolerance(normalize(best.a, true).length)) return { verdict: 'typo', expected: best.a };
  return { verdict: 'wrong', expected: best?.a ?? accepted[0] ?? '' };
}

export function isCorrect(verdict: Verdict): boolean {
  return verdict !== 'wrong';
}
