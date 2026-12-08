import { useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import * as Speech from 'expo-speech';
import { LANGUAGES, type Lang, type Word } from '../data/words';

/**
 * Lectura en voz alta con las voces del teléfono.
 *
 * Pasar solo el idioma no alcanza: si el teléfono no tiene bajada la voz de ese idioma,
 * Android lee la palabra con la voz por defecto (en inglés) y la pronunciación sale mal.
 * Por eso se elige a mano una voz del idioma y, si no hay ninguna, se avisa para instalarla.
 */

type Voice = Speech.Voice;

let voicesPromise: Promise<Voice[]> | null = null;

function loadVoices(): Promise<Voice[]> {
  if (!voicesPromise) {
    const pending = Speech.getAvailableVoicesAsync().catch(() => [] as Voice[]);
    voicesPromise = pending;
    // En Android la lista a veces llega vacía mientras el motor de voz arranca: se vuelve a pedir la próxima vez.
    pending.then((list) => {
      if (list.length === 0 && voicesPromise === pending) voicesPromise = null;
    });
  }
  return voicesPromise;
}

/** "pl-PL", "pl_PL" o "pol-POL" pasan a ["pl", "PL"]. */
function parseTag(tag: string): [string, string] {
  const [lang = '', region = ''] = tag.replace('_', '-').split('-');
  const short = lang.toLowerCase();
  const iso3: Record<string, string> = { pol: 'pl', eng: 'en', spa: 'es' };
  return [iso3[short] ?? short, region.toUpperCase()];
}

/** La mejor voz para un código como "pl-PL": del mismo idioma, mejor si es de la misma región y no necesita internet. */
export function pickVoice(voices: Voice[], speechTag: string): Voice | null {
  const [lang, region] = parseTag(speechTag);
  const candidates = voices.filter((v) => parseTag(v.language)[0] === lang);
  if (candidates.length === 0) return null;
  const score = (v: Voice) =>
    (parseTag(v.language)[1] === region ? 4 : 0) +
    (/network/i.test(v.identifier) ? 0 : 2) +
    (v.quality === Speech.VoiceQuality.Enhanced ? 1 : 0);
  return [...candidates].sort((a, b) => score(b) - score(a))[0];
}

/** Lo que se lee: sin puntos suspensivos ni aclaraciones entre paréntesis, y las alternativas con una pausa. */
export function spokenText(term: string): string {
  return term
    .replace(/\([^)]*\)/g, ' ')
    .replace(/…/g, '')
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ');
}

/** Lee la palabra en voz alta con una voz de ese idioma. */
export function speak(word: Pick<Word, 'term' | 'lang'>): void {
  const tag = LANGUAGES[word.lang].speech;
  const text = spokenText(word.term);
  Speech.stop();
  loadVoices().then((voices) => {
    const voice = pickVoice(voices, tag);
    Speech.speak(text, { language: voice?.language ?? tag, voice: voice?.identifier, rate: 0.9 });
  });
}

export type VoiceStatus = 'checking' | 'ok' | 'missing';

/**
 * Si el teléfono tiene una voz para el idioma. Se vuelve a revisar al volver a la app,
 * por si se instaló una voz desde los ajustes. Fuera de Android se da por buena:
 * ahí el sistema se encarga de elegirla.
 */
export function useVoiceStatus(lang: Lang): VoiceStatus {
  const [status, setStatus] = useState<VoiceStatus>(Platform.OS === 'android' ? 'checking' : 'ok');
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    let alive = true;
    const check = () => {
      voicesPromise = null;
      loadVoices().then((voices) => {
        // Si no se pudo leer la lista no se molesta con avisos.
        if (alive) setStatus(voices.length === 0 || pickVoice(voices, LANGUAGES[lang].speech) ? 'ok' : 'missing');
      });
    };
    check();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      alive = false;
      sub.remove();
    };
  }, [lang]);
  return status;
}

/** Abre los ajustes de texto a voz del teléfono, donde se bajan las voces de otros idiomas. */
export async function openVoiceSettings(): Promise<void> {
  if (Platform.OS === 'android') {
    try {
      await Linking.sendIntent('com.android.settings.TTS_SETTINGS');
      return;
    } catch {
      // Si el teléfono no tiene esa pantalla a mano se abren los ajustes de la app.
    }
  }
  await Linking.openSettings();
}
