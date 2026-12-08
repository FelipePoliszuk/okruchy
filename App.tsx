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
import { nextItem, type QuizItem } from './src/lib/srs';
import { useStore } from './src/lib/store';
import { HomeScreen } from './src/screens/HomeScreen';
import { QuizScreen } from './src/screens/QuizScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { WordsScreen } from './src/screens/WordsScreen';
import { colors } from './src/ui/theme';

type Screen =
  | { name: 'home' }
  | { name: 'words' }
  | { name: 'settings' }
  | { name: 'quiz'; item: QuizItem; fromNotification: boolean; key: number };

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
  const { data, words } = store;
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [permission, setPermission] = useState<PermissionState>('undetermined');
  const [nextAt, setNextAt] = useState<number | null>(null);
  const [foregroundTick, setForegroundTick] = useState(0);
  /** Palabras ya preguntadas en esta tanda, para no repetir la misma enseguida. */
  const recent = useRef<string[]>([]);
  const quizKey = useRef(0);
  const askedPermission = useRef(false);

  const goHome = useCallback(() => setScreen({ name: 'home' }), []);

  const openQuiz = useCallback((item: QuizItem, fromNotification: boolean) => {
    recent.current = [item.wordId, ...recent.current].slice(0, 5);
    quizKey.current += 1;
    setScreen({ name: 'quiz', item, fromNotification, key: quizKey.current });
  }, []);

  const practice = useCallback(() => {
    if (!data) return;
    const item = nextItem(words, data.progress, Date.now(), data.settings.newPerDay, recent.current);
    if (item) openQuiz(item, false);
  }, [data, words, openQuiz]);

  const enableNotifications = useCallback(async () => {
    try {
      setPermission(await enableOrOpenSettings());
    } catch {
      setPermission(await getPermission());
    }
  }, []);

  // Tocar una notificación abre directamente la pregunta de esa palabra.
  useEffect(() => onNotificationTap((item) => openQuiz(item, true)), [openQuiz]);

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

  // Al abrir la app, o al volver a ella, si quedó una notificación de Słówko en la barra
  // se abre su pregunta. No interrumpe si ya se está contestando otra.
  const screenName = useRef(screen.name);
  screenName.current = screen.name;
  const loaded = data !== null;
  useEffect(() => {
    if (!loaded || screenName.current === 'quiz') return;
    takePendingItem()
      .then((item) => {
        if (item && screenName.current !== 'quiz') openQuiz(item, true);
      })
      .catch(() => {});
  }, [loaded, foregroundTick, openQuiz]);

  // La primera vez que se abre la app se piden los permisos.
  useEffect(() => {
    if (!data || askedPermission.current) return;
    askedPermission.current = true;
    if (Object.keys(data.progress).length === 0) requestPermission().then(setPermission).catch(() => {});
  }, [data]);

  // Cada vez que cambia el progreso o los ajustes se reprograman las notificaciones.
  // Se espera un momento para no reprogramar en cada respuesta de una tanda rápida.
  useEffect(() => {
    if (!data) return;
    const timer = setTimeout(() => {
      reschedule(words, data.progress, data.settings)
        .then(setNextAt)
        .catch(() => setNextAt(null));
    }, 1500);
    return () => clearTimeout(timer);
  }, [data, words, permission, foregroundTick]);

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

  const home = (
    <HomeScreen
      words={words}
      progress={data.progress}
      settings={data.settings}
      permission={permission}
      nextAt={nextAt}
      onPractice={practice}
      onWords={() => setScreen({ name: 'words' })}
      onSettings={() => setScreen({ name: 'settings' })}
      onEnableNotifications={enableNotifications}
    />
  );

  switch (screen.name) {
    case 'quiz': {
      const word = words.find((w) => w.id === screen.item.wordId);
      // Si la palabra de la notificación ya no existe (por ejemplo, se quitó), se vuelve al inicio.
      if (!word) return home;
      return (
        <QuizScreen
          key={screen.key}
          item={screen.item}
          word={word}
          words={words}
          fromNotification={screen.fromNotification}
          onAnswer={(correct, ms) => store.answer(word.id, correct, ms)}
          onNext={practice}
          onClose={goHome}
        />
      );
    }
    case 'words':
      return (
        <WordsScreen
          words={words}
          progress={data.progress}
          onAdd={store.addWord}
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
            const item = nextItem(words, data.progress, Date.now(), data.settings.newPerDay, []);
            const word = words.find((w) => w.id === item?.wordId) ?? words[0];
            sendTest(word).catch(() => {});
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
