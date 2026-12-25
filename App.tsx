import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, BackHandler, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  enableOrOpenSettings,
  getPermission,
  onNotificationTap,
  requestPermission,
  reschedule,
  sendTest,
  takePendingItem,
  type PermissionState,
} from './src/lib/notifications';
import {
  introduced,
  nextItem,
  pickDirection,
  REVERSE_BOX,
  shuffle,
  type ProgressMap,
  type QuizItem,
} from './src/lib/srs';
import { summarize } from './src/lib/stats';
import type { AppData } from './src/lib/storage';
import { useStore } from './src/lib/store';
import { useNewVersion } from './src/lib/update';
import { useIncomingText } from './modules/text-intent';
import { I18nContext, STRINGS, type Strings } from './src/i18n';
import { CaptureScreen } from './src/screens/CaptureScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { IntroScreen } from './src/screens/IntroScreen';
import { LearnedScreen, type LearnedFilter } from './src/screens/LearnedScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { QuizScreen } from './src/screens/QuizScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { WordsScreen } from './src/screens/WordsScreen';
import { colors } from './src/ui/theme';

type Screen =
  | { name: 'home' }
  | { name: 'words' }
  | { name: 'progress'; filter: LearnedFilter }
  | { name: 'settings' }
  | { name: 'capture'; text: string; key: number }
  /** Una pregunta. Si la palabra nunca se vio, primero se presenta con su significado. */
  | {
      name: 'quiz';
      item: QuizItem;
      typed: boolean;
      fromNotification: boolean;
      key: number;
      /** Tanda de palabras elegidas, como las difíciles: los ids y en cuál va. */
      session?: { ids: string[]; index: number };
    };

/** Texto del resumen del domingo, con las respuestas de los 7 días anteriores a `at`. */
function summaryContent(data: AppData, words: { id: string; term: string }[], t: Strings, at: number) {
  // Quien todavía no contestó nada no recibe un resumen vacío.
  if (data.log.length === 0 && Object.keys(data.progress).length === 0) return null;
  const summary = summarize(data.log, new Set(words.map((w) => w.id)), at);
  if (summary.answered === 0) return { title: t.summary.notifTitle, body: t.summary.notifEmpty };
  const hardest = summary.hardest ? words.find((w) => w.id === summary.hardest?.id)?.term ?? null : null;
  const percent = Math.round((summary.correct / summary.answered) * 100);
  return { title: t.summary.notifTitle, body: t.summary.notifBody(summary.answered, percent, summary.learned, hardest) };
}

/** Se decide al abrir la pregunta, para que no cambie de forma cuando la respuesta sube la caja. */
function shouldType(data: AppData, wordId: string): boolean {
  const mode = data.settings.answerMode;
  if (mode === 'escribir') return true;
  if (mode === 'opciones') return false;
  return (data.progress[wordId]?.box ?? 0) >= REVERSE_BOX;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <Main />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Main() {
  const store = useStore();
  const t = STRINGS[store.data?.settings.native ?? 'es'];
  return (
    <I18nContext.Provider value={t}>
      <Screens store={store} />
    </I18nContext.Provider>
  );
}

function Screens({ store }: { store: ReturnType<typeof useStore> }) {
  const { data, allWords, words, activeWords } = store;
  const dataRef = useRef(data);
  dataRef.current = data;
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [permission, setPermission] = useState<PermissionState>('undetermined');
  const [nextAt, setNextAt] = useState<number | null>(null);
  const [foregroundTick, setForegroundTick] = useState(0);
  const latestVersion = useNewVersion(foregroundTick);
  /** Palabras ya preguntadas en esta tanda, para no repetir la misma enseguida. */
  const recent = useRef<string[]>([]);
  const quizKey = useRef(0);
  /** Palabras erradas o recién presentadas en esta tanda y cuántas preguntas faltan para que vuelvan. */
  const retry = useRef<{ id: string; wait: number }[]>([]);
  const askedPermission = useRef(false);

  const goHome = useCallback(() => setScreen({ name: 'home' }), []);

  const openQuiz = useCallback((item: QuizItem, fromNotification: boolean) => {
    recent.current = [item.wordId, ...recent.current].slice(0, 5);
    quizKey.current += 1;
    const typed = dataRef.current ? shouldType(dataRef.current, item.wordId) : false;
    setScreen({ name: 'quiz', item, typed, fromNotification, key: quizKey.current });
  }, []);

  /** Pregunta número `index` de una tanda elegida, como las palabras difíciles. */
  const openSession = useCallback((ids: string[], index: number) => {
    const d = dataRef.current;
    const id = ids[index];
    if (!d || !id) return;
    recent.current = [id, ...recent.current].slice(0, 5);
    quizKey.current += 1;
    setScreen({
      name: 'quiz',
      item: { wordId: id, direction: pickDirection(d.progress[id], Math.random) },
      typed: shouldType(d, id),
      fromNotification: false,
      key: quizKey.current,
      session: { ids, index },
    });
  }, []);

  const practiceHard = useCallback((ids: string[]) => openSession(shuffle(ids), 0), [openSession]);

  /** La siguiente pregunta. `progress` permite pasar el progreso recién cambiado, antes de que se redibuje. */
  const practice = useCallback((progress: ProgressMap | undefined = data?.progress) => {
    if (!data || !progress) return;
    // Una palabra que se acaba de errar o de presentar vuelve a las pocas preguntas, en la misma tanda.
    retry.current = retry.current.map((r) => ({ ...r, wait: r.wait - 1 }));
    const ready = retry.current.find((r) => r.wait <= 0);
    if (ready) {
      retry.current = retry.current.filter((r) => r !== ready);
      openQuiz({ wordId: ready.id, direction: pickDirection(progress[ready.id], Math.random) }, false);
      return;
    }
    const item = nextItem(
      activeWords,
      progress,
      Date.now(),
      data.settings.newPerDay,
      recent.current,
      Math.random,
      data.settings.maxLearning,
    );
    if (item) openQuiz(item, false);
    else goHome();
  }, [data, activeWords, openQuiz, goHome]);

  const enableNotifications = useCallback(async () => {
    try {
      setPermission(await enableOrOpenSettings());
    } catch {
      setPermission(await getPermission());
    }
  }, []);

  // Texto mandado desde otra app (seleccionar y elegir Okruchy, o Compartir): se traduce y se ofrece agregarlo.
  const openCapture = useCallback((text: string) => {
    quizKey.current += 1;
    setScreen({ name: 'capture', text, key: quizKey.current });
  }, []);
  useIncomingText(openCapture, data !== null);

  // Tocar una notificación abre directamente la pregunta de esa palabra.
  useEffect(
    () =>
      onNotificationTap(
        (item) => openQuiz(item, true),
        () => setScreen({ name: 'progress', filter: 'dificiles' }),
      ),
    [openQuiz],
  );

  // Al volver a la app se revisa el permiso, por si se cambió desde los ajustes del teléfono.
  useEffect(() => {
    getPermission().then(setPermission);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        getPermission().then(setPermission);
        setForegroundTick((t) => t + 1);
      }
    });
    return () => sub.remove();
  }, []);

  // Al abrir la app, o al volver a ella, si quedó una notificación de Okruchy en la barra
  // se abre su pregunta. No interrumpe si ya se está contestando otra.
  const screenName = useRef(screen.name);
  screenName.current = screen.name;
  const loaded = data !== null;
  useEffect(() => {
    if (!loaded || screenName.current === 'quiz' || screenName.current === 'capture') return;
    takePendingItem()
      .then((item) => {
        if (item && screenName.current !== 'quiz' && screenName.current !== 'capture') openQuiz(item, true);
      })
      .catch(() => {});
  }, [loaded, foregroundTick, openQuiz]);

  // La primera vez que se abre la app, después de elegir los idiomas, se piden los permisos.
  useEffect(() => {
    if (!data || !data.settings.onboarded || askedPermission.current) return;
    askedPermission.current = true;
    if (Object.keys(data.progress).length === 0) requestPermission().then(setPermission).catch(() => {});
  }, [data]);

  // Cada vez que cambia el progreso o los ajustes se reprograman las notificaciones.
  // Se espera un momento para no reprogramar en cada respuesta de una tanda rápida.
  useEffect(() => {
    if (!data) return;
    const timer = setTimeout(() => {
      const t = STRINGS[data.settings.native];
      reschedule(activeWords, data.progress, data.settings, t, (at) => summaryContent(data, words, t, at))
        .then(setNextAt)
        .catch(() => setNextAt(null));
    }, 1500);
    return () => clearTimeout(timer);
  }, [data, words, activeWords, permission, foregroundTick]);

  // Botón atrás de Android: vuelve al inicio en vez de cerrar la app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen.name === 'home') return false;
      goHome();
      return true;
    });
    return () => sub.remove();
  }, [screen.name, goHome]);

  if (!data) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!data.settings.onboarded) {
    return (
      <OnboardingScreen
        initialNative={data.settings.native}
        onDone={(native, lang) => store.updateSettings({ native, lang, onboarded: true })}
      />
    );
  }

  const home = (
    <HomeScreen
      words={words}
      activeCount={activeWords.length}
      progress={data.progress}
      settings={data.settings}
      permission={permission}
      nextAt={nextAt}
      newVersion={latestVersion !== data.settings.dismissedVersion ? latestVersion : null}
      onDismissVersion={() => store.updateSettings({ dismissedVersion: latestVersion })}
      onPractice={() => practice()}
      onWords={() => setScreen({ name: 'words' })}
      onProgress={(filter) => setScreen({ name: 'progress', filter })}
      onPracticeHard={practiceHard}
      onSettings={() => setScreen({ name: 'settings' })}
      onEnableNotifications={enableNotifications}
    />
  );

  switch (screen.name) {
    case 'quiz': {
      // Se busca en todos los idiomas: la notificación puede ser de antes de cambiar de idioma.
      const word = allWords.find((w) => w.id === screen.item.wordId);
      // Si la palabra de la notificación ya no existe (por ejemplo, se quitó), se vuelve al inicio.
      if (!word) return home;
      if (!data.progress[word.id]) {
        return (
          <IntroScreen
            key={screen.key}
            word={word}
            onDone={(known) => {
              store.introduce(word.id, known);
              if (!known) retry.current.push({ id: word.id, wait: 3 });
              if (screen.fromNotification) goHome();
              else practice({ ...data.progress, [word.id]: introduced(Date.now(), known) });
            }}
            onClose={goHome}
          />
        );
      }
      return (
        <QuizScreen
          key={screen.key}
          item={screen.item}
          word={word}
          words={allWords.filter((w) => w.lang === word.lang)}
          typed={screen.typed}
          fromNotification={screen.fromNotification}
          session={screen.session && { index: screen.session.index, total: screen.session.ids.length }}
          onAnswer={(correct, ms, typed) => {
            store.answer(word.id, correct, ms, typed);
            retry.current = retry.current.filter((r) => r.id !== word.id);
            if (correct) return;
            if (screen.session) {
              // En una tanda elegida, la palabra errada vuelve al final, una vez.
              setScreen((s) =>
                s.name === 'quiz' && s.session && !s.session.ids.slice(s.session.index + 1).includes(word.id)
                  ? { ...s, session: { ...s.session, ids: [...s.session.ids, word.id] } }
                  : s,
              );
            } else {
              retry.current.push({ id: word.id, wait: 3 });
            }
          }}
          onNext={() => {
            const s = screen.session;
            if (!s) practice();
            else if (s.index + 1 < s.ids.length) openSession(s.ids, s.index + 1);
            else setScreen({ name: 'progress', filter: 'dificiles' });
          }}
          onClose={goHome}
        />
      );
    }
    case 'capture':
      return (
        <CaptureScreen
          key={screen.key}
          text={screen.text}
          currentLang={data.settings.lang}
          native={data.settings.native}
          onAdd={store.addWord}
          onDone={goHome}
        />
      );
    case 'progress':
      return (
        <LearnedScreen
          words={words}
          progress={data.progress}
          log={data.log}
          initialFilter={screen.filter}
          onPracticeHard={practiceHard}
          onBack={goHome}
        />
      );
    case 'words':
      return (
        <WordsScreen
          lang={data.settings.lang}
          native={data.settings.native}
          words={words}
          activeCategories={data.settings.categories}
          progress={data.progress}
          onAdd={(term, meaning) => store.addWord(term, meaning)}
          onRemove={store.removeWord}
          onBack={goHome}
        />
      );
    case 'settings':
      return (
        <SettingsScreen
          settings={data.settings}
          permission={permission}
          onChange={store.updateSettings}
          onTest={() => {
            const item = nextItem(
              activeWords,
              data.progress,
              Date.now(),
              data.settings.newPerDay,
              [],
              Math.random,
              data.settings.maxLearning,
            );
            const word = words.find((w) => w.id === item?.wordId) ?? activeWords[0] ?? words[0];
            sendTest(word, !data.progress[word.id], STRINGS[data.settings.native]).catch(() => {});
          }}
          onEnableNotifications={enableNotifications}
          onReset={store.resetProgress}
          onBack={goHome}
        />
      );
    default:
      return home;
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
