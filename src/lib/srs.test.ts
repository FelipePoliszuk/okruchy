import { describe, expect, it } from 'vitest';
import { BUILTIN_WORDS, CATEGORIES, type Word } from '../data/words';
import { makeSlots } from './schedule';
import {
  INTERVALS,
  RETRY_AFTER_ERROR,
  SLOW_MS,
  buildOptions,
  buildQueue,
  nextItem,
  planItems,
  review,
  type ProgressMap,
} from './srs';

const NOW = new Date(2026, 11, 7, 12, 0, 0).getTime();
const HOUR = 60 * 60 * 1000;
const fixedRng = () => 0.42;

const words: Word[] = [
  { id: 'a', lang: 'pl', term: 'dziękuję', es: 'gracias', category: 'saludos' },
  { id: 'b', lang: 'pl', term: 'cześć', es: 'hola', category: 'saludos' },
  { id: 'c', lang: 'pl', term: 'tak', es: 'sí', category: 'saludos' },
  { id: 'd', lang: 'pl', term: 'jeden', es: 'uno', category: 'numeros' },
  { id: 'e', lang: 'pl', term: 'dwa', es: 'dos', category: 'numeros' },
];

describe('review', () => {
  it('sube una caja al acertar rápido', () => {
    const p = review(undefined, true, 2000, NOW);
    expect(p.box).toBe(1);
    expect(p.dueAt).toBe(NOW + INTERVALS[1]);
    const p2 = review(p, true, 2000, NOW + HOUR);
    expect(p2.box).toBe(2);
    expect(p2.seen).toBe(2);
    expect(p2.correct).toBe(2);
    expect(p2.firstSeen).toBe(NOW);
  });

  it('vuelve a la caja 0 al fallar y la trae en media hora', () => {
    const p = review({ box: 4, dueAt: NOW, firstSeen: 0, lastSeen: 0, seen: 5, correct: 5 }, false, 1000, NOW);
    expect(p.box).toBe(0);
    expect(p.dueAt).toBe(NOW + RETRY_AFTER_ERROR);
  });

  it('no sube de caja si el acierto fue lento', () => {
    const p = review({ box: 2, dueAt: NOW, firstSeen: 0, lastSeen: 0, seen: 2, correct: 2 }, true, SLOW_MS + 1, NOW);
    expect(p.box).toBe(2);
  });
});

describe('buildQueue', () => {
  it('pone primero las vencidas, después las nuevas con límite y al final el resto', () => {
    const progress: ProgressMap = {
      a: { box: 1, dueAt: NOW + HOUR, firstSeen: 0, lastSeen: 0, seen: 1, correct: 1 },
      b: { box: 1, dueAt: NOW - HOUR, firstSeen: 0, lastSeen: 0, seen: 1, correct: 1 },
    };
    expect(buildQueue(words, progress, NOW, 2)).toEqual(['b', 'c', 'd', 'a']);
    expect(buildQueue(words, progress, NOW, 0)).toEqual(['b', 'a']);
  });
});

describe('nextItem', () => {
  it('respeta las palabras nuevas que ya se vieron hoy', () => {
    const progress: ProgressMap = {
      a: { box: 1, dueAt: NOW + HOUR, firstSeen: NOW - HOUR, lastSeen: 0, seen: 1, correct: 1 },
    };
    // Límite de 1 nueva por día y ya se vio una hoy: no hay nuevas, sigue con la que vence antes.
    expect(nextItem(words, progress, NOW, 1, [], fixedRng)?.wordId).toBe('a');
    expect(nextItem(words, progress, NOW, 2, [], fixedRng)?.wordId).toBe('b');
  });

  it('no repite las palabras recién preguntadas', () => {
    expect(nextItem(words, {}, NOW, 5, ['a', 'b'], fixedRng)?.wordId).toBe('c');
    // Aunque el cupo de nuevas sea 1, la recién preguntada no lo ocupa.
    expect(nextItem(words, {}, NOW, 1, ['a'], fixedRng)?.wordId).toBe('b');
  });
});

describe('planItems', () => {
  it('asigna palabras distintas y limita las nuevas por día', () => {
    const slots = [NOW + HOUR, NOW + 2 * HOUR, NOW + 3 * HOUR];
    const plan = planItems(words, {}, slots, 2, fixedRng);
    expect(plan.map((p) => p.wordId)).toEqual(['a', 'b']);
  });

  it('adelanta un repaso si no hay nada vencido ni nuevas permitidas', () => {
    const progress: ProgressMap = {
      a: { box: 1, dueAt: NOW + 2 * HOUR, firstSeen: 0, lastSeen: 0, seen: 1, correct: 1 },
    };
    const plan = planItems(words, progress, [NOW + HOUR, NOW + 3 * HOUR], 0, fixedRng);
    // A la primera hora todavía no venció y no hay nuevas permitidas, así que adelanta el repaso.
    expect(plan.map((p) => p.wordId)).toEqual(['a']);
  });
});

describe('buildOptions', () => {
  it('da cuatro opciones distintas que incluyen la correcta', () => {
    for (const word of BUILTIN_WORDS) {
      const sameLang = BUILTIN_WORDS.filter((w) => w.lang === word.lang);
      for (const dir of ['term-es', 'es-term'] as const) {
        const options = buildOptions(word, dir, sameLang);
        expect(options).toHaveLength(4);
        expect(new Set(options).size).toBe(4);
        expect(options).toContain(dir === 'term-es' ? word.es : word.term);
      }
    }
  });
});

describe('vocabulario', () => {
  it('no tiene ids repetidos', () => {
    expect(new Set(BUILTIN_WORDS.map((w) => w.id)).size).toBe(BUILTIN_WORDS.length);
  });

  it('tiene palabras de cada categoría en cada idioma', () => {
    for (const lang of ['pl', 'en'] as const) {
      for (const c of CATEGORIES.filter((c) => c.id !== 'mias')) {
        const count = BUILTIN_WORDS.filter((w) => w.lang === lang && w.category === c.id).length;
        expect(count, `${lang} ${c.id}`).toBeGreaterThanOrEqual(4);
      }
    }
  });
});

describe('makeSlots', () => {
  it('reparte las notificaciones dentro del horario y solo en el futuro', () => {
    const slots = makeSlots(NOW, 3, { perDay: 6, startHour: 9, endHour: 21 }, Math.random);
    // Hoy a las 12 ya pasaron uno o dos tramos de la mañana.
    expect(slots.length).toBeGreaterThanOrEqual(15);
    expect(slots.length).toBeLessThanOrEqual(17);
    for (const at of slots) {
      const h = new Date(at).getHours();
      expect(h).toBeGreaterThanOrEqual(9);
      expect(h).toBeLessThan(21);
      expect(at).toBeGreaterThan(NOW);
    }
    const sorted = [...slots].sort((x, y) => x - y);
    expect(slots).toEqual(sorted);
  });
});
