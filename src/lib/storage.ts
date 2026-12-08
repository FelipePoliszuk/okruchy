import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASIC_CATEGORIES, type Category, type Lang, type Word } from '../data/words';
import type { ScheduleSettings } from './schedule';
import type { ProgressMap } from './srs';

/** opciones: siempre cuatro opciones. escribir: siempre se escribe. mixto: se escribe cuando la palabra ya se conoce un poco. */
export type AnswerMode = 'opciones' | 'escribir' | 'mixto';

export interface Settings extends ScheduleSettings {
  /** Notificaciones activadas. */
  enabled: boolean;
  /** Palabras nuevas que se presentan por día como máximo. */
  newPerDay: number;
  /** Idioma que se está aprendiendo. */
  lang: Lang;
  /** Categorías que entran en las preguntas. "Mis palabras" entra siempre. */
  categories: Category[];
  answerMode: AnswerMode;
}

export interface AppData {
  progress: ProgressMap;
  custom: Word[];
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  perDay: 6,
  startHour: 9,
  endHour: 21,
  newPerDay: 5,
  lang: 'pl',
  categories: BASIC_CATEGORIES,
  answerMode: 'mixto',
};

const KEY = 'okruchy:v1';
/** Dónde se guardaba antes de que la app se llamara Okruchy. Se lee una vez y se pasa a la clave nueva. */
const OLD_KEYS = ['slowko:v1'];

async function readSaved(): Promise<string | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (raw) return raw;
  for (const old of OLD_KEYS) {
    const legacy = await AsyncStorage.getItem(old);
    if (legacy) return legacy;
  }
  return null;
}

/** Las palabras propias de la primera versión guardaban el término en "pl" y no tenían idioma. */
function migrateWord(w: Word & { pl?: string }): Word {
  return { id: w.id, lang: w.lang ?? 'pl', term: w.term ?? w.pl ?? '', es: w.es, category: 'mias' };
}

export async function loadData(): Promise<AppData> {
  try {
    const raw = await readSaved();
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppData>;
      return {
        progress: parsed.progress ?? {},
        custom: (parsed.custom ?? []).map(migrateWord),
        settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
      };
    }
  } catch {
    // Si el guardado está roto se arranca de cero en vez de trabar la app.
  }
  return { progress: {}, custom: [], settings: DEFAULT_SETTINGS };
}

export async function saveData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}
