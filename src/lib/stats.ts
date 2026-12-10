import type { Word } from '../data/words';
import { dayKey, LEARNED_BOX, type ProgressMap } from './srs';

const DAY = 24 * 60 * 60 * 1000;

/** Una respuesta: cuándo, qué palabra, si estuvo bien y en qué caja estaba antes y quedó después. */
export interface LogEntry {
  t: number;
  id: string;
  ok: boolean;
  p: number;
  b: number;
}

/** Días de respuestas que se guardan. Alcanza para el resumen semanal y no crece sin límite. */
export const LOG_DAYS = 60;

export function appendLog(log: LogEntry[], entry: LogEntry): LogEntry[] {
  const cutoff = entry.t - LOG_DAYS * DAY;
  const kept = log.length > 0 && log[0].t < cutoff ? log.filter((e) => e.t >= cutoff) : log;
  return [...kept, entry];
}

export interface Difficulty {
  word: Word;
  wrong: number;
  seen: number;
  correct: number;
  score: number;
}

/**
 * Las palabras que más cuestan ahora, de la más difícil a la menos.
 * Suman los errores, las veces que se olvidó después de saberla y los aciertos lentos;
 * resta la caja en la que está, así una palabra que se erró hace mucho pero ya se afirmó sale de la lista.
 */
export function hardWords(words: Word[], progress: ProgressMap): Difficulty[] {
  const out: Difficulty[] = [];
  for (const word of words) {
    const p = progress[word.id];
    if (!p) continue;
    const wrong = p.seen - p.correct;
    const slow = p.slow ?? 0;
    const score = wrong + (p.lapses ?? 0) + 0.5 * slow - 0.5 * p.box;
    if ((wrong > 0 || slow >= 2) && score > 0) out.push({ word, wrong, seen: p.seen, correct: p.correct, score });
  }
  return out.sort(
    (a, b) =>
      b.score - a.score ||
      a.correct / a.seen - b.correct / b.seen ||
      progress[b.word.id].lastSeen - progress[a.word.id].lastSeen,
  );
}

export interface WeekSummary {
  answered: number;
  correct: number;
  /** Días con al menos una respuesta. */
  days: number;
  /** Palabras que llegaron a aprendidas. */
  learned: number;
  /** La que más se erró en esos días. */
  hardest: { id: string; wrong: number } | null;
  /** Una que se venía errando y ahora sale bien. */
  improved: { id: string } | null;
}

/** Resumen de los `days` días que terminan en `end`, solo con las palabras de `ids`. */
export function summarize(log: LogEntry[], ids: Set<string>, end: number, days = 7): WeekSummary {
  const start = end - days * DAY;
  const before = log.filter((e) => e.t <= end && ids.has(e.id));
  const week = before.filter((e) => e.t > start);

  const wrongInWeek = new Map<string, number>();
  const learned = new Set<string>();
  for (const e of week) {
    if (!e.ok) wrongInWeek.set(e.id, (wrongInWeek.get(e.id) ?? 0) + 1);
    if (e.ok && e.p < LEARNED_BOX && e.b >= LEARNED_BOX) learned.add(e.id);
  }

  let hardest: WeekSummary['hardest'] = null;
  for (const [id, wrong] of wrongInWeek) if (!hardest || wrong > hardest.wrong) hardest = { id, wrong };

  // Mejoró: tuvo errores, las dos últimas respuestas salieron bien y la última fue en estos días.
  const byWord = new Map<string, LogEntry[]>();
  for (const e of before) {
    const list = byWord.get(e.id);
    if (list) list.push(e);
    else byWord.set(e.id, [e]);
  }
  let improved: { id: string; wrong: number } | null = null;
  for (const [id, entries] of byWord) {
    if (id === hardest?.id || entries.length < 3) continue;
    const [a, b] = entries.slice(-2);
    if (!a.ok || !b.ok || b.t <= start) continue;
    const wrong = entries.filter((e) => !e.ok).length;
    if (wrong > 0 && (!improved || wrong > improved.wrong)) improved = { id, wrong };
  }

  return {
    answered: week.length,
    correct: week.filter((e) => e.ok).length,
    days: new Set(week.map((e) => dayKey(e.t))).size,
    learned: learned.size,
    hardest,
    improved: improved && { id: improved.id },
  };
}

/** El próximo domingo a la hora indicada. Si hoy es domingo y todavía no pasó esa hora, es hoy. */
export function nextSundayAt(now: number, hour: number): number {
  const d = new Date(now);
  d.setHours(hour, 0, 0, 0);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  if (d.getTime() <= now + 60 * 1000) d.setDate(d.getDate() + 7);
  return d.getTime();
}
