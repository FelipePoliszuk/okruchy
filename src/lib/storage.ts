import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASIC_CATEGORIES, type Category, type CustomWord, type Lang } from '../data/words';
import type { ScheduleSettings } from './schedule';
import type { ProgressMap } from './srs';
import type { LogEntry } from './stats';

/** opciones: siempre cuatro opciones. escribir: siempre se escribe. mixto: se escribe cuando la palabra ya se conoce un poco. */
export type AnswerMode = 'opciones' | 'escribir' | 'mixto';

export interface Settings extends ScheduleSettings {
  /** Notificaciones activadas. */
  enabled: boolean;
  /** Palabras nuevas que se presentan por día como máximo. Con 0 no entran nuevas. */
  newPerDay: number;
  /** Tope de palabras en aprendizaje a la vez: las nuevas entran solo cuando hay lugar. */
  maxLearning: number;
  /** Idioma que se está aprendiendo. */
  lang: Lang;
  /** Idioma nativo: el de la interfaz y los significados. */
  native: Lang;
  /** Si ya se eligieron los idiomas en la primera pantalla. */
  onboarded: boolean;
  /** Categorías que entran en las preguntas. "Mis palabras" entra siempre. */
  categories: Category[];
  answerMode: AnswerMode;
  /** Resumen de la semana por notificación, los domingos. */
  weeklySummary: boolean;
  /** Última versión nueva que se eligió no instalar: no se vuelve a avisar de esa. */
  dismissedVersion: string | null;
}

export interface AppData {
  progress: ProgressMap;
  custom: CustomWord[];
  settings: Settings;
  /** Las respuestas de los últimos días, para el resumen semanal. */
  log: LogEntry[];
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  perDay: 6,
  startHour: 9,
  endHour: 21,
  newPerDay: 3,
  maxLearning: 5,
  lang: 'pl',
  native: 'es',
  onboarded: false,
  categories: BASIC_CATEGORIES,
  answerMode: 'mixto',
  weeklySummary: true,
  dismissedVersion: null,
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

type SavedWord = Partial<CustomWord> & { id: string; pl?: string; es?: string };

/**
 * Las palabras propias de la primera versión guardaban el término en "pl" y no tenían idioma.
 * Hasta que se pudo elegir el idioma nativo, el significado estaba en "es" y siempre en castellano.
 */
function migrateWord(w: SavedWord): CustomWord {
  return {
    id: w.id,
    lang: w.lang ?? 'pl',
    term: w.term ?? w.pl ?? '',
    meaning: w.meaning ?? w.es ?? '',
    native: w.native ?? 'es',
  };
}

/** En una instalación nueva, el idioma nativo arranca en el del teléfono hasta que se elige. */
export async function loadData(initialNative: Lang = 'es'): Promise<AppData> {
  try {
    const raw = await readSaved();
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Omit<AppData, 'custom'>> & { custom?: SavedWord[] };
      const settings = { ...DEFAULT_SETTINGS, ...parsed.settings };
      // Quien ya usaba la app antes de poder elegir idiomas la usaba en castellano: no se le muestra la bienvenida.
      if (parsed.settings && parsed.settings.onboarded === undefined) settings.onboarded = true;
      return {
        progress: parsed.progress ?? {},
        custom: (parsed.custom ?? []).map(migrateWord),
        settings,
        log: Array.isArray(parsed.log) ? parsed.log : [],
      };
    }
  } catch {
    // Si el guardado está roto se arranca de cero en vez de trabar la app.
  }
  return { progress: {}, custom: [], settings: { ...DEFAULT_SETTINGS, native: initialNative }, log: [] };
}

export async function saveData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}
