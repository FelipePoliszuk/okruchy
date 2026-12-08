import { describe, expect, it } from 'vitest';
import { cleanCapturedText, guessLang } from './capture';

describe('cleanCapturedText', () => {
  it('saca comillas, puntos y espacios de más', () => {
    expect(cleanCapturedText('  „dziękuję”. ')).toBe('dziękuję');
    expect(cleanCapturedText('"however,"')).toBe('however');
    expect(cleanCapturedText('dzień\n dobry')).toBe('dzień dobry');
  });

  it('deja los signos que son parte de una frase', () => {
    expect(cleanCapturedText('Jak się masz?')).toBe('Jak się masz?');
  });
});

describe('guessLang', () => {
  it('reconoce el polaco por sus letras', () => {
    expect(guessLang('dziękuję', 'en', 'es')).toBe('pl');
    expect(guessLang('Łódź', 'en', 'es')).toBe('pl');
  });

  it('reconoce el castellano por sus letras, salvo que sea el idioma nativo', () => {
    expect(guessLang('mañana', 'en', 'pl')).toBe('es');
    expect(guessLang('mañana', 'pl', 'es')).toBe('pl');
  });

  it('si no hay pistas usa el idioma que se está aprendiendo', () => {
    expect(guessLang('kot', 'pl', 'es')).toBe('pl');
    expect(guessLang('cat', 'en', 'es')).toBe('en');
  });
});
