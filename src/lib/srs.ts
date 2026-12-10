import type { Word } from '../data/words';

/**
 * Repaso espaciado con cajas (sistema Leitner).
 * Cada acierto sube la palabra una caja y la aleja en el tiempo.
 * Un error la vuelve a la caja 0 y la trae de nuevo en media hora.
 */

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/** Cuánto esperar antes de volver a preguntar una palabra que está en cada caja. */
export const INTERVALS = [0, 4 * HOUR, 1 * DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY];
export const MAX_BOX = INTERVALS.length - 1;
/** Desde esta caja una palabra cuenta como aprendida. */
export const LEARNED_BOX = 3;
/** Desde esta caja también se pregunta al revés (del idioma nativo al que se aprende). */
export const REVERSE_BOX = 2;
/** Un acierto más lento que esto no sube de caja: la palabra todavía cuesta. */
export const SLOW_MS = 8000;
export const RETRY_AFTER_ERROR = 30 * MIN;

export interface Progress {
  box: number;
  dueAt: number;
  firstSeen: number;
  lastSeen: number;
  seen: number;
  correct: number;
  /** Veces que se erró después de haberla acertado: la palabra se olvidó. */
  lapses?: number;
  /** Aciertos lentos: se sabía, pero costó. */
  slow?: number;
}

export type ProgressMap = Record<string, Progress>;

/**
 * term-es: se muestra la palabra y se pregunta qué significa. es-term: al revés.
 * Los nombres vienen de cuando el significado era siempre en castellano; se mantienen
 * porque quedan guardados en las notificaciones ya programadas.
 */
export type Direction = 'term-es' | 'es-term';

export interface QuizItem {
  wordId: string;
  direction: Direction;
}

export function review(
  prev: Progress | undefined,
  correct: boolean,
  elapsedMs: number,
  now: number,
  slowMs: number = SLOW_MS,
): Progress {
  const base: Progress = prev ?? { box: 0, dueAt: now, firstSeen: now, lastSeen: now, seen: 0, correct: 0 };
  let box: number;
  let wait: number;
  const isSlow = correct && elapsedMs > slowMs;
  if (!correct) {
    box = 0;
    wait = RETRY_AFTER_ERROR;
  } else if (isSlow && base.box > 0) {
    box = base.box;
    wait = INTERVALS[box];
  } else {
    box = Math.min(base.box + 1, MAX_BOX);
    wait = INTERVALS[box];
  }
  return {
    box,
    dueAt: now + wait,
    firstSeen: base.firstSeen,
    lastSeen: now,
    seen: base.seen + 1,
    correct: base.correct + (correct ? 1 : 0),
    lapses: (base.lapses ?? 0) + (!correct && base.box > 0 ? 1 : 0),
    slow: (base.slow ?? 0) + (isSlow ? 1 : 0),
  };
}

/**
 * Números al azar que dependen solo de un texto. Sirve para que los horarios y las preguntas
 * de las notificaciones no cambien cada vez que se reprograman, y no haya que volver a programarlas.
 */
export function seededRng(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dayKey(time: number): string {
  const d = new Date(time);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Cuántas de estas palabras se vieron por primera vez ese día. */
export function newSeenOn(progress: ProgressMap, day: string, words: Word[]): number {
  return words.filter((w) => progress[w.id] && dayKey(progress[w.id].firstSeen) === day).length;
}

/**
 * Ordena las palabras para preguntar a la hora `at`:
 * primero las vencidas (la más vieja primero), después las nuevas
 * (hasta `newAllowed`, en el orden de la lista), y al final el resto
 * por fecha de vencimiento, por si se quiere seguir practicando.
 */
export function buildQueue(words: Word[], progress: ProgressMap, at: number, newAllowed: number): string[] {
  const due: Word[] = [];
  const fresh: Word[] = [];
  const later: Word[] = [];
  for (const w of words) {
    const p = progress[w.id];
    if (!p) fresh.push(w);
    else if (p.dueAt <= at) due.push(w);
    else later.push(w);
  }
  due.sort((a, b) => progress[a.id].dueAt - progress[b.id].dueAt);
  later.sort((a, b) => progress[a.id].dueAt - progress[b.id].dueAt);
  return [
    ...due.map((w) => w.id),
    ...fresh.slice(0, Math.max(0, newAllowed)).map((w) => w.id),
    ...later.map((w) => w.id),
  ];
}

export function pickDirection(p: Progress | undefined, rng: () => number): Direction {
  if (p && p.box >= REVERSE_BOX && rng() < 0.5) return 'es-term';
  return 'term-es';
}

/** La siguiente pregunta para practicar dentro de la app. */
export function nextItem(
  words: Word[],
  progress: ProgressMap,
  now: number,
  newPerDay: number,
  exclude: string[],
  rng: () => number = Math.random,
): QuizItem | null {
  const newAllowed = newPerDay - newSeenOn(progress, dayKey(now), words);
  const queue = buildQueue(
    words.filter((w) => !exclude.includes(w.id)),
    progress,
    now,
    newAllowed,
  );
  const id = queue[0] ?? words.find((w) => !exclude.includes(w.id))?.id ?? words[0]?.id;
  if (!id) return null;
  return { wordId: id, direction: pickDirection(progress[id], rng) };
}

/**
 * Asigna una palabra distinta a cada horario de notificación.
 * Simula qué estará vencido en cada horario y respeta el límite de palabras nuevas por día.
 */
export function planItems(
  words: Word[],
  progress: ProgressMap,
  slots: number[],
  newPerDay: number,
  rng?: () => number,
): (QuizItem & { at: number })[] {
  const used = new Set<string>();
  const plannedNew = new Map<string, number>();
  const plan: (QuizItem & { at: number })[] = [];
  for (const at of slots) {
    const day = dayKey(at);
    const newAllowed = newPerDay - newSeenOn(progress, day, words) - (plannedNew.get(day) ?? 0);
    const id = buildQueue(
      words.filter((w) => !used.has(w.id)),
      progress,
      at,
      newAllowed,
    )[0];
    if (!id) break;
    used.add(id);
    if (!progress[id]) plannedNew.set(day, (plannedNew.get(day) ?? 0) + 1);
    // Sin rng, la dirección depende solo de la palabra y el horario: así el plan no cambia si nada cambió.
    plan.push({ at, wordId: id, direction: pickDirection(progress[id], rng ?? seededRng(`${id}@${at}`)) });
  }
  return plan;
}

export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Cuatro opciones: la correcta y tres distractores, preferentemente de la misma categoría. */
export function buildOptions(word: Word, direction: Direction, words: Word[], rng: () => number = Math.random): string[] {
  const field = direction === 'term-es' ? 'meaning' : 'term';
  const answer = word[field];
  // Afuera las que también serían correctas: mismo significado o misma palabra.
  const pool = (list: Word[]) =>
    shuffle(
      list.filter((w) => w.id !== word.id && w[field] !== answer && w.meaning !== word.meaning && w.term !== word.term),
      rng,
    );
  const sameCategory = pool(words.filter((w) => w.category === word.category));
  const others = pool(words.filter((w) => w.category !== word.category));
  const distractors: string[] = [];
  for (const w of [...sameCategory, ...others]) {
    if (distractors.length === 3) break;
    if (!distractors.includes(w[field])) distractors.push(w[field]);
  }
  return shuffle([answer, ...distractors], rng);
}

export function answerOf(word: Word, direction: Direction): string {
  return direction === 'term-es' ? word.meaning : word.term;
}

export function promptOf(word: Word, direction: Direction): string {
  return direction === 'term-es' ? word.term : word.meaning;
}
