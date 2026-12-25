import { describe, expect, it } from 'vitest';
import { builtinWords, CATEGORIES, LANG_CODES, type Word } from '../data/words';
import { makeSlots } from './schedule';
import {
  INTERVALS,
  RETRY_AFTER_ERROR,
  SLOW_MS,
  LEARNED_BOX,
  learningCount,
  dayKey,
  newSeenOn,
  KNOWN_CHECK,
  INTRO_DELAY,
  introduced,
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
const PAIRS = LANG_CODES.flatMap((t) => LANG_CODES.filter((n) => n !== t).map((n) => [t, n] as const));

const words: Word[] = [
  { id: 'a', lang: 'pl', term: 'dziękuję', meaning: 'gracias', category: 'saludos' },
  { id: 'b', lang: 'pl', term: 'cześć', meaning: 'hola', category: 'saludos' },
  { id: 'c', lang: 'pl', term: 'tak', meaning: 'sí', category: 'saludos' },
  { id: 'd', lang: 'pl', term: 'jeden', meaning: 'uno', category: 'numeros' },
  { id: 'e', lang: 'pl', term: 'dwa', meaning: 'dos', category: 'numeros' },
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

  it('un acierto lento cuenta como acierto, pero queda anotado', () => {
    const p = review({ box: 2, dueAt: NOW, firstSeen: 0, lastSeen: 0, seen: 2, correct: 2 }, true, SLOW_MS + 1, NOW);
    expect(p.box).toBe(3);
    expect(p.slow).toBe(1);
  });

  it('repetirla enseguida, antes de que toque, no la sube de caja', () => {
    const p = review(undefined, true, 1000, NOW);
    const again = review(p, true, 1000, NOW + 10 * 60 * 1000);
    expect(again.box).toBe(1);
    expect(again.dueAt).toBe(p.dueAt);
    expect(again.correct).toBe(2);
    // Después de un error vuelve a tocar en media hora, y ese acierto sí cuenta.
    const wrong = review(p, false, 1000, NOW);
    expect(review(wrong, true, 1000, NOW + RETRY_AFTER_ERROR).box).toBe(1);
  });

  it('se aprende con 5 aciertos seguidos y, si hay que escribir, el último escrito', () => {
    let p = review(undefined, true, 1000, NOW);
    let t = NOW;
    for (let i = 0; i < 4; i++) {
      t = p.dueAt;
      p = review(p, true, 1000, t, { requireTyped: true, typed: false });
    }
    expect(p.box).toBe(LEARNED_BOX - 1);
    p = review(p, true, 1000, p.dueAt, { requireTyped: true, typed: true });
    expect(p.box).toBe(LEARNED_BOX);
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

describe('palabras nuevas presentadas', () => {
  it('al presentarla queda en aprendizaje y toca al rato', () => {
    const p = introduced(NOW);
    expect(p).toMatchObject({ box: 0, seen: 0, correct: 0, firstSeen: NOW, dueAt: NOW + INTRO_DELAY });
    expect(learningCount(words, { a: p })).toBe(1);
    expect(newSeenOn({ a: p }, dayKey(NOW), words)).toBe(1);
    // En la próxima notificación, es la primera de la fila.
    expect(buildQueue(words, { a: p }, NOW + HOUR, 3)[0]).toBe('a');
  });

  it('la primera respuesta cuenta aunque se acabe de presentar', () => {
    const p = review(introduced(NOW), true, 1000, NOW + 60 * 1000);
    expect(p.box).toBe(1);
    expect(p.seen).toBe(1);
    // La segunda, enseguida, ya no.
    expect(review(p, true, 1000, NOW + 2 * 60 * 1000).box).toBe(1);
  });

  it('la que ya se sabía no ocupa lugar ni cuenta como nueva del día', () => {
    const p = introduced(NOW, true);
    expect(p.box).toBe(LEARNED_BOX);
    expect(p.dueAt).toBe(NOW + KNOWN_CHECK);
    expect(learningCount(words, { a: p })).toBe(0);
    expect(newSeenOn({ a: p }, dayKey(NOW), words)).toBe(0);
    expect(nextItem(words, { a: p }, NOW, 1, ['a'], fixedRng, 1)?.wordId).toBe('b');
    // Si al preguntarla se erra, pasa a las que se están aprendiendo.
    const wrong = review(p, false, 1000, p.dueAt);
    expect(learningCount(words, { a: wrong })).toBe(1);
  });
});

describe('ritmo de palabras nuevas', () => {
  const learningWord = (id: string) => ({ box: 1, dueAt: NOW + HOUR, firstSeen: 0, lastSeen: 0, seen: 1, correct: 1 });

  it('no suma nuevas si ya hay tantas en aprendizaje como el tope', () => {
    const progress: ProgressMap = { a: learningWord('a'), b: learningWord('b') };
    expect(learningCount(words, progress)).toBe(2);
    // Tope de 2: no entra ninguna nueva, sigue con las que se están aprendiendo.
    expect(nextItem(words, progress, NOW, 5, [], fixedRng, 2)?.wordId).toBe('a');
    // Tope de 3: entra una.
    expect(nextItem(words, progress, NOW, 5, [], fixedRng, 3)?.wordId).toBe('c');
  });

  it('con el tope lleno repite una reciente antes que sumar una nueva', () => {
    const progress: ProgressMap = { a: learningWord('a'), b: learningWord('b') };
    expect(nextItem(words, progress, NOW, 5, ['a', 'b'], fixedRng, 2)?.wordId).toBe('b');
  });

  it('con 0 nuevas por día no entra ninguna', () => {
    const progress: ProgressMap = { a: learningWord('a') };
    expect(nextItem(words, progress, NOW, 0, [], fixedRng)?.wordId).toBe('a');
  });

  it('entre las vencidas pregunta primero las que menos se saben', () => {
    const progress: ProgressMap = {
      a: { box: 4, dueAt: NOW - 3 * HOUR, firstSeen: 0, lastSeen: 0, seen: 4, correct: 4 },
      b: { box: 0, dueAt: NOW - HOUR, firstSeen: 0, lastSeen: 0, seen: 2, correct: 0 },
    };
    expect(buildQueue(words, progress, NOW, 0)).toEqual(['b', 'a']);
  });

  it('las notificaciones respetan el tope y repiten las que se aprenden en días distintos', () => {
    const progress: ProgressMap = { a: learningWord('a') };
    const day = 24 * HOUR;
    const slots = [NOW + HOUR, NOW + 2 * HOUR, NOW + day, NOW + day + HOUR];
    const plan = planItems(words, progress, slots, 5, fixedRng, 2);
    const ids = plan.map((p) => p.wordId);
    // Entra una sola nueva (tope 2 con una ya en aprendizaje) y "a" vuelve al día siguiente.
    expect(new Set(ids.filter((id) => id !== 'a')).size).toBe(1);
    expect(ids.filter((id) => id === 'a').length).toBe(2);
  });
});

describe('buildOptions', () => {
  it('da cuatro opciones distintas que incluyen la correcta', () => {
    for (const [target, native] of PAIRS) {
      const list = builtinWords(target, native);
      for (const word of list) {
        for (const dir of ['term-es', 'es-term'] as const) {
          const options = buildOptions(word, dir, list);
          expect(options).toHaveLength(4);
          expect(new Set(options).size).toBe(4);
          expect(options).toContain(dir === 'term-es' ? word.meaning : word.term);
        }
      }
    }
  });

  it('no ofrece como distractor otra palabra con el mismo significado', () => {
    const list: Word[] = [
      { id: 'a', lang: 'es', term: 'perdón', meaning: 'przepraszam', category: 'saludos' },
      { id: 'b', lang: 'es', term: 'disculpe', meaning: 'przepraszam', category: 'saludos' },
      ...words.map((w) => ({ ...w, lang: 'es' as const })),
    ];
    for (let i = 0; i < 20; i++) expect(buildOptions(list[0], 'es-term', list)).not.toContain('disculpe');
  });
});

describe('vocabulario', () => {
  it('no tiene ids repetidos y no deja significados vacíos', () => {
    for (const [target, native] of PAIRS) {
      const list = builtinWords(target, native);
      expect(new Set(list.map((w) => w.id)).size, `${target} desde ${native}`).toBe(list.length);
      for (const w of list) expect(w.meaning.trim(), w.id).not.toBe('');
    }
  });

  it('mantiene los ids de antes, para no perder el progreso guardado', () => {
    const ids = new Set([...builtinWords('pl', 'es'), ...builtinWords('en', 'es')].map((w) => w.id));
    for (const id of ['saludos:cześć', 'saludos:proszę', 'verbos:iść', 'cuerpo:ręka', 'en:saludos:hello', 'en:cuerpo:arm']) {
      expect(ids.has(id), id).toBe(true);
    }
  });

  it('tiene palabras de cada categoría en cada combinación de idiomas', () => {
    for (const [target, native] of PAIRS) {
      for (const c of CATEGORIES.filter((c) => c.id !== 'mias')) {
        const count = builtinWords(target, native).filter((w) => w.category === c.id).length;
        expect(count, `${target} desde ${native}: ${c.id}`).toBeGreaterThanOrEqual(4);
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
