import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-speech', () => ({ VoiceQuality: { Default: 'Default', Enhanced: 'Enhanced' } }));
vi.mock('react-native', () => ({ AppState: {}, Linking: {}, Platform: { OS: 'android' } }));

const { pickVoice, spokenText } = await import('./speech');

const voice = (identifier: string, language: string, quality = 'Default') =>
  ({ identifier, name: identifier, language, quality }) as never;

describe('pickVoice', () => {
  const voices = [
    voice('en-us-x-sfg-local', 'en-US'),
    voice('pl-pl-x-oda-network', 'pl-PL'),
    voice('pl-pl-x-oda-local', 'pl-PL'),
  ];

  it('elige una voz del idioma, mejor la que no necesita internet', () => {
    expect(pickVoice(voices, 'pl-PL')?.identifier).toBe('pl-pl-x-oda-local');
  });

  it('devuelve null si no hay voz para ese idioma', () => {
    expect(pickVoice([voice('en-us-x-sfg-local', 'en-US')], 'pl-PL')).toBeNull();
  });

  it('acepta códigos de tres letras y con guion bajo', () => {
    expect(pickVoice([voice('a', 'pol-POL')], 'pl-PL')?.identifier).toBe('a');
    expect(pickVoice([voice('b', 'pl_PL')], 'pl-PL')?.identifier).toBe('b');
  });

  it('prefiere la misma región', () => {
    expect(pickVoice([voice('gb', 'en-GB'), voice('us', 'en-US')], 'en-US')?.identifier).toBe('us');
  });
});

describe('spokenText', () => {
  it('saca aclaraciones y puntos suspensivos y separa alternativas', () => {
    expect(spokenText('mam na imię…')).toBe('mam na imię');
    expect(spokenText('hola / chau (informal)')).toBe('hola, chau');
  });
});
