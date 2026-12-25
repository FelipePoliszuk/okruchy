import type { Word } from '../data/words';

/**
 * Repaso espaciado con cajas (sistema Leitner).
 * Cada acierto sube la palabra una caja y la aleja en el tiempo.
 * Un error la vuelve a la caja 0 y la trae de nuevo en media hora.
 * Así, la caja es la cantidad de aciertos seguidos que cuentan.
 */

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/** Cuánto esperar antes de volver a preguntar una palabra que está en cada caja. */
export const INTERVALS = [0, 4 * HOUR, 1 * DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY];
export const MAX_BOX = INTERVALS.length - 1;
/** Una palabra cuenta como aprendida después de 5 aciertos seguidos. */
export const LEARNED_BOX = 5;
/**
 * Un acierto que llega antes de que la palabra toque y a menos de esta distancia del anterior
 * no la sube de caja: repetirla varias veces en un rato no es haberla aprendido.
 */
export const MIN_GAP_MS = 60 * MIN;
/** Desde esta caja también se pregunta al revés (del idioma nativo al que se aprende). */
export const REVERSE_BOX = 2;
/** Un acierto más lento que esto cuenta como acierto lento: la palabra todavía cuesta. */
export const SLOW_MS = 8000;
export const RETRY_AFTER_ERROR = 30 * MIN;
/** Después de presentar una palabra nueva, cuánto falta para que toque la primera pregunta. */
export const INTRO_DELAY = 10 * MIN;
/** Una palabra que se marcó como sabida vuelve a los pocos días, para confirmarlo. */
export const KNOWN_CHECK = 3 * DAY;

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
  /** Al presentarla se marcó como ya sabida, y todavía no se preguntó. */
  known?: boolean;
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

/**
 * El progreso de una palabra que se acaba de presentar: ya se vio, pero no se preguntó nunca.
 * Si ya se sabía, pasa directo a aprendida y no ocupa lugar entre las que se están aprendiendo.
 */
export function introduced(now: number, known = false): Progress {
  const base = { firstSeen: now, lastSeen: now, seen: 0, correct: 0 };
  return known
    ? { ...base, box: LEARNED_BOX, dueAt: now + KNOWN_CHECK, known: true }
    : { ...base, box: 0, dueAt: now + INTRO_DELAY };
}

export interface ReviewOptions {
  /** Desde cuánto un acierto se considera lento. */
  slowMs?: number;
  /** Si la respuesta se escribió. */
  typed?: boolean;
  /**
   * Si para llegar a aprendida hay que escribirla. Con opciones se puede adivinar,
   * así que en ese caso las opciones suben la palabra solo hasta la caja anterior.
   */
  requireTyped?: boolean;
}

export function review(
  prev: Progress | undefined,
  correct: boolean,
  elapsedMs: number,
  now: number,
  opts: ReviewOptions = {},
): Progress {
  const base: Progress = prev ?? { box: 0, dueAt: now, firstSeen: now, lastSeen: now, seen: 0, correct: 0 };
  const isSlow = correct && elapsedMs > (opts.slowMs ?? SLOW_MS);
  let box = base.box;
  let dueAt = base.dueAt;
  if (!correct) {
    box = 0;
    dueAt = now + RETRY_AFTER_ERROR;
  } else {
    // La primera respuesta cuenta aunque la palabra se acabe de presentar.
    const tooSoon = base.seen > 0 && base.dueAt > now && now - base.lastSeen < MIN_GAP_MS;
    if (!tooSoon) {
      box = Math.min(base.box + 1, MAX_BOX);
      if (opts.requireTyped && !opts.typed) box = Math.min(box, Math.max(base.box, LEARNED_BOX - 1));
      dueAt = now + INTERVALS[box];
    }
  }
  return {
    box,
    dueAt,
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

/** Cuántas de estas palabras se vieron por primera vez ese día, sin las que ya se sabían. */
export function newSeenOn(progress: ProgressMap, day: string, words: Word[]): number {
  return words.filter((w) => {
    const p = progress[w.id];
    return p && !p.known && dayKey(p.firstSeen) === day;
  }).length;
}

/** Cuántas de estas palabras se están aprendiendo: ya se vieron pero todavía no se aprendieron. */
export function learningCount(words: Word[], progress: ProgressMap): number {
  return words.filter((w) => progress[w.id] && progress[w.id].box < LEARNED_BOX).length;
}

/**
 * Ordena las palabras para preguntar a la hora `at`:
 * primero las vencidas, empezando por las que menos se saben (caja más baja);
 * después las nuevas (hasta `newAllowed`, en el orden de la lista); y al final el resto,
 * también con las que se están aprendiendo antes que las ya aprendidas.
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
  const byNeed = (a: Word, b: Word) => {
    const pa = progress[a.id];
    const pb = progress[b.id];
    const learnedA = pa.box >= LEARNED_BOX ? 1 : 0;
    const learnedB = pb.box >= LEARNED_BOX ? 1 : 0;
    return learnedA - learnedB || pa.box - pb.box || pa.dueAt - pb.dueAt;
  };
  due.sort(byNeed);
  later.sort(byNeed);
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

/**
 * Cuántas palabras nuevas pueden entrar: las que quedan del día y las que entran en el
 * tope de palabras en aprendizaje. Las nuevas entran solo cuando hay lugar.
 */
function newRoom(words: Word[], progress: ProgressMap, day: string, newPerDay: number, maxLearning: number): number {
  return Math.min(newPerDay - newSeenOn(progress, day, words), maxLearning - learningCount(words, progress));
}

/** La siguiente pregunta para practicar dentro de la app. */
export function nextItem(
  words: Word[],
  progress: ProgressMap,
  now: number,
  newPerDay: number,
  exclude: string[],
  rng: () => number = Math.random,
  maxLearning = Infinity,
): QuizItem | null {
  const newAllowed = newRoom(words, progress, dayKey(now), newPerDay, maxLearning);
  // Si todo lo que se puede preguntar se acaba de preguntar, se repite una reciente
  // (menos la última) antes que meter una nueva por encima del límite.
  const id =
    buildQueue(words.filter((w) => !exclude.includes(w.id)), progress, now, newAllowed)[0] ??
    buildQueue(words.filter((w) => w.id !== exclude[0]), progress, now, newAllowed)[0] ??
    buildQueue(words, progress, now, newAllowed)[0];
  if (!id) return null;
  return { wordId: id, direction: pickDirection(progress[id], rng) };
}

/**
 * Asigna una palabra a cada horario de notificación, sin repetir dentro del mismo día.
 * Simula qué estará vencido en cada horario y respeta el límite de palabras nuevas por día
 * y el tope de palabras en aprendizaje. Una palabra que se está aprendiendo puede volver al día siguiente.
 */
export function planItems(
  words: Word[],
  progress: ProgressMap,
  slots: number[],
  newPerDay: number,
  rng?: () => number,
  maxLearning = Infinity,
): (QuizItem & { at: number })[] {
  const usedByDay = new Map<string, Set<string>>();
  const plannedNew = new Map<string, number>();
  let plannedNewTotal = 0;
  const learning = learningCount(words, progress);
  const plan: (QuizItem & { at: number })[] = [];
  for (const at of slots) {
    const day = dayKey(at);
    let used = usedByDay.get(day);
    if (!used) {
      used = new Set<string>();
      usedByDay.set(day, used);
    }
    const newAllowed = Math.min(
      newPerDay - newSeenOn(progress, day, words) - (plannedNew.get(day) ?? 0),
      maxLearning - learning - plannedNewTotal,
    );
    const id = buildQueue(
      words.filter((w) => !used.has(w.id)),
      progress,
      at,
      newAllowed,
    )[0];
    if (!id) continue;
    used.add(id);
    if (!progress[id] && !isPlanned(plan, id)) {
      plannedNew.set(day, (plannedNew.get(day) ?? 0) + 1);
      plannedNewTotal += 1;
    }
    // Sin rng, la dirección depende solo de la palabra y el horario: así el plan no cambia si nada cambió.
    plan.push({ at, wordId: id, direction: pickDirection(progress[id], rng ?? seededRng(`${id}@${at}`)) });
  }
  return plan;
}

function isPlanned(plan: QuizItem[], id: string): boolean {
  return plan.some((p) => p.wordId === id);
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
