import { describe, expect, it } from 'vitest';
import { builtinWords, LANG_CODES, type Word } from '../data/words';
import { acceptedAnswers, alternatives, checkTyped, distance, normalize } from './answer';

const w = (id: string, term: string, meaning: string, lang: Word['lang'] = 'pl'): Word => ({
  id,
  term,
  meaning,
  lang,
  category: 'saludos',
});

describe('normalize', () => {
  it('ignora mayúsculas, signos y notas entre paréntesis', () => {
    expect(normalize('¿Cómo estás?', false)).toBe('cómo estás');
    expect(normalize('buenas noches (al llegar)', false)).toBe('buenas noches');
  });

  it('saca acentos y letras especiales del polaco', () => {
    expect(normalize('Dziękuję', true)).toBe('dziekuje');
    expect(normalize('łóżko', true)).toBe('lozko');
    expect(normalize('żółty', true)).toBe('zolty');
  });
});

describe('alternatives', () => {
  it('separa las alternativas', () => {
    expect(alternatives('hola / chau (informal)')).toEqual(['hola', 'chau (informal)']);
  });
});

describe('distance', () => {
  it('cuenta las letras de diferencia', () => {
    expect(distance('gracias', 'gracias')).toBe(0);
    expect(distance('gracas', 'gracias')).toBe(1);
    expect(distance('kot', 'kto')).toBe(2);
  });
});

describe('checkTyped', () => {
  it('acepta cualquiera de las alternativas', () => {
    expect(checkTyped('chau', alternatives('hola / chau (informal)')).verdict).toBe('exact');
    expect(checkTyped('Hola', alternatives('hola / chau (informal)')).verdict).toBe('exact');
  });

  it('marca cuando solo faltan acentos', () => {
    expect(checkTyped('dziekuje', ['dziękuję'])).toEqual({ verdict: 'accents', expected: 'dziękuję' });
    expect(checkTyped('cafe', ['café']).verdict).toBe('accents');
  });

  it('perdona un error de tipeo en palabras medianas', () => {
    expect(checkTyped('gracas', ['gracias'])).toEqual({ verdict: 'typo', expected: 'gracias' });
  });

  it('no perdona errores en palabras muy cortas', () => {
    expect(checkTyped('si', ['sí']).verdict).toBe('accents');
    expect(checkTyped('se', ['sí']).verdict).toBe('wrong');
  });

  it('rechaza respuestas distintas o vacías', () => {
    expect(checkTyped('perro', ['gato']).verdict).toBe('wrong');
    expect(checkTyped('  ', ['gato']).verdict).toBe('wrong');
  });
});

describe('acceptedAnswers', () => {
  it('al preguntar el significado, acepta las alternativas en castellano', () => {
    expect(acceptedAnswers(w('a', 'pić', 'tomar / beber'), 'term-es', [])).toEqual(['tomar', 'beber']);
  });

  it('al preguntar cómo se dice, acepta otras palabras con el mismo significado', () => {
    const list = [w('a', 'toaleta', 'baño'), w('b', 'łazienka', 'baño'), w('c', 'bathroom', 'baño', 'en')];
    expect(acceptedAnswers(list[0], 'es-term', list)).toEqual(['toaleta', 'łazienka']);
  });

  it('funciona con todo el vocabulario', () => {
    for (const target of LANG_CODES) {
      for (const native of LANG_CODES.filter((n) => n !== target)) {
        const list = builtinWords(target, native);
        for (const word of list) {
          expect(checkTyped(alternatives(word.term)[0], acceptedAnswers(word, 'es-term', list)).verdict).toBe('exact');
          expect(checkTyped(alternatives(word.meaning)[0], acceptedAnswers(word, 'term-es', list)).verdict).toBe('exact');
        }
      }
    }
  });
});
