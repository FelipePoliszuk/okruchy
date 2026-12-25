import { describe, expect, it } from 'vitest';
import { CONCEPTS } from './concepts';
import { EXAMPLES } from './examples';
import { builtinWords, LANG_CODES } from './words';

const ROWS = Object.values(CONCEPTS).flat();

describe('frases de ejemplo', () => {
  it('cada palabra tiene la suya y no sobra ninguna', () => {
    const keys = ROWS.map((r) => r[0]);
    // La clave es la celda en castellano: si se repitiera, dos palabras compartirían la frase.
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
    expect(keys.filter((k) => !EXAMPLES[k])).toEqual([]);
    expect(Object.keys(EXAMPLES).filter((k) => !keys.includes(k))).toEqual([]);
  });

  it('llega a cada palabra en el idioma que se aprende, con la traducción al nativo', () => {
    const kawa = builtinWords('pl', 'es').find((w) => w.term === 'kawa');
    expect(kawa?.example).toEqual({ text: 'Rano piję kawę.', meaning: 'A la mañana tomo café.' });
    for (const target of LANG_CODES)
      for (const native of LANG_CODES)
        for (const w of builtinWords(target, native)) expect(w.example?.text, w.id).toBeTruthy();
  });

  it('usa la palabra que ejemplifica', () => {
    const plain = (s: string) =>
      s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z' ]/g, ' ');
    const missing: string[] = [];
    for (const target of LANG_CODES) {
      for (const w of builtinWords(target, target === 'es' ? 'en' : 'es')) {
        const text = plain(w.example!.text);
        const found = w.term.split('/').some((alt) => {
          const words = plain(alt.replace(/\([^)]*\)/g, '')).split(' ').filter(Boolean);
          const key = target === 'en' && words[0] === 'to' ? words[1] : words[0];
          // En polaco y en los verbos cambia el final: alcanza con que coincida el comienzo.
          return ` ${text}`.includes(` ${key.slice(0, key.length > 4 ? 4 : Math.min(3, key.length))}`);
        });
        if (!found) missing.push(`${target}: ${w.term} -> ${w.example!.text}`);
      }
    }
    // Formas que no se parecen a la del diccionario: verbos irregulares y cambios de raíz.
    expect(missing).toEqual([
      'es: ser / estar -> Estoy en casa.',
      'es: tener -> Tengo una pregunta.',
      'es: querer -> Quiero aprender polaco.',
      'es: ir -> Voy a la escuela en colectivo.',
      'es: comer -> Como fruta todos los días.',
      'es: tomar / beber -> Tomo mucha agua.',
      'es: saber -> Sé dónde vive.',
      'es: amar -> Te amo.',
      "en: to be -> I'm at home.",
      'pl: cukier -> Piję herbatę bez cukru.',
      'pl: być -> Jestem w domu.',
      'pl: mieć -> Mam pytanie.',
      'pl: chcieć -> Chcę nauczyć się polskiego.',
      'pl: iść -> Idę do pracy pieszo.',
      'pl: jeść -> Codziennie jem owoce.',
      'pl: pić -> Piję dużo wody.',
      'pl: wiedzieć -> Wiem, gdzie on mieszka.',
      'pl: oko -> Mam coś w oku.',
    ]);
  });
});
