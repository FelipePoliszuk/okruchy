import { describe, expect, it } from 'vitest';
import type { Word } from '../data/words';
import { makeSlots } from './schedule';
import { LEARNED_BOX, planItems, review, type ProgressMap } from './srs';
import { appendLog, hardWords, LOG_DAYS, nextSundayAt, summarize, type LogEntry } from './stats';

const DAY = 24 * 60 * 60 * 1000;
// Miércoles 9 de diciembre de 2026, 12:00.
const NOW = new Date(2026, 11, 9, 12, 0, 0).getTime();

const word = (id: string): Word => ({ id, lang: 'pl', term: id, meaning: id, category: 'saludos' });
const entry = (id: string, daysAgo: number, ok: boolean, p = 0, b = ok ? p + 1 : 0): LogEntry => ({
  t: NOW - daysAgo * DAY,
  id,
  ok,
  p,
  b,
});

describe('review', () => {
  it('cuenta los olvidos y los aciertos lentos', () => {
    let p = review(undefined, true, 1000, NOW);
    p = review(p, true, 20000, p.dueAt);
    expect(p.slow).toBe(1);
    p = review(p, false, 1000, NOW);
    expect(p.lapses).toBe(1);
    // Errar una palabra que nunca se acertó no es un olvido.
    expect(review(undefined, false, 1000, NOW).lapses).toBe(0);
  });
});

describe('hardWords', () => {
  const words = ['a', 'b', 'c', 'd'].map(word);
  const base = { dueAt: NOW, firstSeen: 0, lastSeen: 0 };

  it('ordena por cuánto cuestan y deja afuera las que ya se afirmaron', () => {
    const progress: ProgressMap = {
      a: { ...base, box: 0, seen: 6, correct: 2, lapses: 2 },
      b: { ...base, box: 1, seen: 3, correct: 2 },
      c: { ...base, box: 4, seen: 8, correct: 7 },
      d: { ...base, box: 2, seen: 2, correct: 2 },
    };
    expect(hardWords(words, progress).map((h) => h.word.id)).toEqual(['a', 'b']);
  });
});

describe('appendLog', () => {
  it('descarta lo que tiene más de LOG_DAYS días', () => {
    const old = entry('a', LOG_DAYS + 1, true);
    const recent = entry('b', 1, true);
    expect(appendLog([old, recent], entry('c', 0, true)).map((e) => e.id)).toEqual(['b', 'c']);
  });
});

describe('summarize', () => {
  const ids = new Set(['a', 'b', 'c']);

  it('cuenta respuestas, aciertos, días y palabras aprendidas de los últimos 7 días', () => {
    const log = [
      entry('a', 10, false),
      entry('a', 3, true, LEARNED_BOX - 1, LEARNED_BOX),
      entry('b', 2, false),
      entry('b', 2, false),
      entry('c', 0, true),
      entry('x', 0, false),
    ];
    const s = summarize(log, ids, NOW);
    expect(s.answered).toBe(4);
    expect(s.correct).toBe(2);
    expect(s.days).toBe(3);
    expect(s.learned).toBe(1);
    expect(s.hardest).toEqual({ id: 'b', wrong: 2 });
  });

  it('encuentra una palabra que se venía errando y ahora sale bien', () => {
    const log = [entry('a', 9, false), entry('a', 8, false), entry('a', 2, true), entry('a', 1, true)];
    expect(summarize(log, ids, NOW).improved).toEqual({ id: 'a' });
  });

  it('sin respuestas en la semana devuelve ceros', () => {
    const s = summarize([entry('a', 20, true)], ids, NOW);
    expect(s).toMatchObject({ answered: 0, days: 0, hardest: null });
  });
});

describe('nextSundayAt', () => {
  it('da el próximo domingo a esa hora', () => {
    const at = new Date(nextSundayAt(NOW, 21));
    expect(at.getDay()).toBe(0);
    expect(at.getHours()).toBe(21);
    expect(at.getTime() - NOW).toBeLessThanOrEqual(7 * DAY);
    expect(at.getTime()).toBeGreaterThan(NOW);
  });
});

describe('notificaciones estables', () => {
  it('los horarios del día no cambian al volver a calcularlos', () => {
    const s = { perDay: 6, startHour: 9, endHour: 21 };
    expect(makeSlots(NOW, 3, s)).toEqual(makeSlots(NOW + 5 * 60 * 1000, 3, s));
  });

  it('el plan sale igual si no cambió nada', () => {
    const words = ['a', 'b', 'c'].map(word);
    const progress: ProgressMap = { a: { box: 3, dueAt: NOW, firstSeen: 0, lastSeen: 0, seen: 3, correct: 3 } };
    const slots = makeSlots(NOW, 2, { perDay: 4, startHour: 9, endHour: 21 });
    expect(planItems(words, progress, slots, 5)).toEqual(planItems(words, progress, slots, 5));
  });
});
