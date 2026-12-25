import { Linking, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { Word } from '../data/words';
import type { Strings } from '../i18n';
import { makeSlots } from './schedule';
import { planItems, promptOf, type Direction, type ProgressMap, type QuizItem } from './srs';
import type { Settings } from './storage';
import { nextSundayAt } from './stats';

/** En la web no hay notificaciones locales: ahí la app sirve solo para ver la interfaz. */
export const notificationsSupported = Platform.OS !== 'web';

const CHANNEL_ID = 'palabras';
/** Días que se dejan programados por adelantado. iOS acepta hasta 64 notificaciones pendientes. */
const DAYS_AHEAD = 3;

if (notificationsSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export type PermissionState = 'granted' | 'denied' | 'undetermined' | 'unsupported';

/** Canal de Android propio, o undefined si no se pudo crear. */
let channelId: string | undefined;

/**
 * Crea el canal de Android. En Expo Go (SDK 58) crear canales falla con un error interno;
 * en ese caso se sigue sin canal propio y Android usa el canal genérico, que también funciona.
 */
async function ensureChannel(name = 'Okruchy'): Promise<void> {
  if (Platform.OS !== 'android' || channelId) return;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name,
      importance: Notifications.AndroidImportance.HIGH,
    });
    channelId = CHANNEL_ID;
  } catch {
    channelId = undefined;
  }
}

export async function getPermission(): Promise<PermissionState> {
  if (!notificationsSupported) return 'unsupported';
  const status = await Notifications.getPermissionsAsync();
  if (status.granted || status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) return 'granted';
  return status.canAskAgain ? 'undetermined' : 'denied';
}

export async function requestPermission(): Promise<PermissionState> {
  if (!notificationsSupported) return 'unsupported';
  // En Android 13 o más el pedido de permiso no aparece si todavía no existe un canal.
  await ensureChannel();
  const current = await getPermission();
  if (current !== 'undetermined') return current;
  await Notifications.requestPermissionsAsync();
  return getPermission();
}

/**
 * Si el permiso está bloqueado el sistema ya no muestra el pedido,
 * así que lo único que sirve es mandar a los ajustes del teléfono.
 */
export async function enableOrOpenSettings(): Promise<PermissionState> {
  const state = await requestPermission();
  if (state === 'denied') await Linking.openSettings();
  return state;
}

/** Una palabra que nunca se vio llega con su significado, para conocerla; las demás, como pregunta. */
function contentFor(
  word: Word,
  direction: Direction,
  isNew: boolean,
  t: Strings,
): Notifications.NotificationContentInput {
  if (isNew) {
    return { title: t.intro.title, body: `${word.term} = ${word.meaning}`, data: { wordId: word.id, direction } };
  }
  return {
    title: direction === 'term-es' ? t.quiz.whatDoesItMean : t.quiz.howDoYouSay(word.lang),
    body: promptOf(word, direction),
    data: { wordId: word.id, direction },
  };
}

/** Hora del resumen de los domingos: al cierre del horario de notificaciones. */
export function summaryHour(settings: Settings): number {
  return Math.min(settings.endHour, 23);
}

/** Lo último que se programó. Si el plan nuevo es igual, no se toca nada. */
let lastSignature: string | null = null;

/**
 * Arma las notificaciones de los próximos días con el progreso actual y, si está activado,
 * el resumen del domingo. `summaryFor` recibe la hora de envío y devuelve el texto, o null.
 *
 * Los horarios y las preguntas salen iguales si nada cambió, así que en ese caso no se
 * borra ni se vuelve a programar nada: se ahorran decenas de llamadas al sistema por respuesta.
 */
export async function reschedule(
  words: Word[],
  progress: ProgressMap,
  settings: Settings,
  t: Strings,
  summaryFor?: (at: number) => { title: string; body: string } | null,
): Promise<number | null> {
  if (!notificationsSupported) return null;
  if (!settings.enabled || (await getPermission()) !== 'granted') {
    if (lastSignature !== 'off') {
      await Notifications.cancelAllScheduledNotificationsAsync();
      lastSignature = 'off';
    }
    return null;
  }

  const byId = new Map(words.map((w) => [w.id, w]));
  const plan = planItems(
    words,
    progress,
    makeSlots(Date.now(), DAYS_AHEAD, settings),
    settings.newPerDay,
    undefined,
    settings.maxLearning,
  );
  const requests: { at: number; content: Notifications.NotificationContentInput }[] = [];
  for (const item of plan) {
    const word = byId.get(item.wordId);
    if (word) requests.push({ at: item.at, content: contentFor(word, item.direction, !progress[word.id], t) });
  }
  if (settings.weeklySummary && summaryFor) {
    const at = nextSundayAt(Date.now(), summaryHour(settings));
    const summary = summaryFor(at);
    if (summary) requests.push({ at, content: { ...summary, data: { summary: true } } });
  }

  const signature = JSON.stringify([channelId, requests.map((r) => [r.at, r.content.title, r.content.body, r.content.data])]);
  if (signature === lastSignature) return plan[0]?.at ?? null;

  await ensureChannel(t.notifications.channel);
  await Notifications.cancelAllScheduledNotificationsAsync();
  lastSignature = null;
  await Promise.all(
    requests.map((r) =>
      Notifications.scheduleNotificationAsync({
        content: r.content,
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.at, channelId },
      }),
    ),
  );
  lastSignature = JSON.stringify([channelId, requests.map((r) => [r.at, r.content.title, r.content.body, r.content.data])]);
  return plan[0]?.at ?? null;
}

/** Manda una notificación de prueba en pocos segundos. */
export async function sendTest(word: Word, isNew: boolean, t: Strings, seconds = 5): Promise<void> {
  if (!notificationsSupported) return;
  await ensureChannel(t.notifications.channel);
  await Notifications.scheduleNotificationAsync({
    content: contentFor(word, 'term-es', isNew, t),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: Date.now() + seconds * 1000,
      channelId,
    },
  });
}



function itemFromNotification(notification: Notifications.Notification): QuizItem | null {
  const data = notification.request.content.data as { wordId?: unknown; direction?: unknown } | null;
  if (typeof data?.wordId !== 'string') return null;
  // 'es-pl' es el nombre que usaba la primera versión.
  const direction: Direction = data.direction === 'es-term' || data.direction === 'es-pl' ? 'es-term' : 'term-es';
  return { wordId: data.wordId, direction };
}

/**
 * Busca la notificación de Okruchy más reciente que sigue en la barra del teléfono,
 * la saca de la barra y devuelve su pregunta.
 *
 * Sirve para abrir la app a mano en vez de tocar la notificación: en Android,
 * Expo Go 58 se cierra al tocar cualquier notificación.
 */
export async function takePendingItem(): Promise<QuizItem | null> {
  if (!notificationsSupported) return null;
  const presented = await Notifications.getPresentedNotificationsAsync();
  const latest = presented
    .filter((n) => itemFromNotification(n))
    .sort((a, b) => b.date - a.date)[0];
  if (!latest) return null;
  await Notifications.dismissNotificationAsync(latest.request.identifier).catch(() => {});
  return itemFromNotification(latest);
}

/**
 * Avisa cada vez que se toca una notificación, tanto si la app estaba abierta
 * como si la notificación fue lo que la abrió: la de una palabra o la del resumen semanal.
 */
export function onNotificationTap(handler: (item: QuizItem) => void, onSummary: () => void): () => void {
  if (!notificationsSupported) return () => {};
  const handled = new Set<string>();
  const handle = (response: Notifications.NotificationResponse | null) => {
    if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const key = response.notification.request.identifier + response.notification.date;
    if (handled.has(key)) return;
    const data = response.notification.request.content.data as { summary?: unknown } | null;
    const item = itemFromNotification(response.notification);
    if (!item && data?.summary !== true) return;
    handled.add(key);
    if (item) handler(item);
    else onSummary();
    Notifications.clearLastNotificationResponseAsync().catch(() => {});
  };
  Notifications.getLastNotificationResponseAsync().then(handle).catch(() => {});
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}
