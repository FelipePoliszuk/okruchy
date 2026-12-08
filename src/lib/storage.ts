import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Word } from '../data/words';
import type { ScheduleSettings } from './schedule';
import type { ProgressMap } from './srs';

export interface Settings extends ScheduleSettings {
  /** Notificaciones activadas. */
  enabled: boolean;
  /** Palabras nuevas que se presentan por día como máximo. */
  newPerDay: number;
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
};

const KEY = 'slowko:v1';

export async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppData>;
      return {
        progress: parsed.progress ?? {},
        custom: parsed.custom ?? [],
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
