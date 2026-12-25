import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { builtinWordsFor, type Lang, type Word } from '../data/words';
import { deviceLang } from '../i18n';
import { loadData, saveData, type AppData, type Settings } from './storage';
import { introduced, review } from './srs';
import { appendLog } from './stats';

/** Con respuestas escritas se da más tiempo antes de considerar que la palabra todavía cuesta. */
const SLOW_TYPED_MS = 15000;
/** Espera antes de guardar, para juntar varios cambios seguidos en una sola escritura. */
const SAVE_DELAY_MS = 400;

export function useStore() {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    loadData(deviceLang()).then(setData);
  }, []);

  // Se guarda un momento después del último cambio, y enseguida si la app pasa a segundo plano,
  // para no escribir en cada toque ni perder la última respuesta si el sistema cierra la app.
  const latest = useRef(data);
  latest.current = data;
  const saved = useRef<AppData | null>(null);
  const flush = useCallback(() => {
    const current = latest.current;
    if (!current || current === saved.current) return;
    saved.current = current;
    saveData(current).catch(() => {
      saved.current = null;
    });
  }, []);

  useEffect(() => {
    if (!data) return;
    const timer = setTimeout(flush, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [data, flush]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') flush();
    });
    return () => sub.remove();
  }, [flush]);

  const lang = data?.settings.lang ?? 'pl';
  const native = data?.settings.native ?? 'es';
  const categories = data?.settings.categories;
  const custom = data?.custom;

  /**
   * Todas las palabras de todos los idiomas, con el significado en el idioma nativo.
   * Las propias van primero: son las que más interesan. Solo entran las que tienen
   * el significado escrito en el idioma nativo actual.
   */
  const allWords = useMemo<Word[]>(
    () => [
      ...(custom ?? [])
        .filter((w) => w.native === native)
        .map((w): Word => ({ id: w.id, lang: w.lang, term: w.term, meaning: w.meaning, category: 'mias' })),
      ...builtinWordsFor(native),
    ],
    [custom, native],
  );

  /** Las del idioma que se está aprendiendo. */
  const words = useMemo<Word[]>(() => allWords.filter((w) => w.lang === lang), [allWords, lang]);

  /** Las que entran en las preguntas y las notificaciones: las propias y las de categorías activas. */
  const activeWords = useMemo<Word[]>(
    () => words.filter((w) => w.category === 'mias' || (categories ?? []).includes(w.category)),
    [words, categories],
  );

  const answer = useCallback((wordId: string, correct: boolean, elapsedMs: number, typed: boolean) => {
    setData((d) => {
      if (!d) return d;
      const now = Date.now();
      const prev = d.progress[wordId];
      const next = review(prev, correct, elapsedMs, now, {
        slowMs: typed ? SLOW_TYPED_MS : undefined,
        typed,
        requireTyped: d.settings.answerMode !== 'opciones',
      });
      return {
        ...d,
        progress: { ...d.progress, [wordId]: next },
        log: appendLog(d.log, { t: now, id: wordId, ok: correct, p: prev?.box ?? 0, b: next.box }),
      };
    });
  }, []);

  /** Anota que se presentó una palabra nueva y, si es el caso, que ya se sabía. */
  const introduce = useCallback((wordId: string, known: boolean) => {
    setData((d) =>
      !d || d.progress[wordId]
        ? d
        : { ...d, progress: { ...d.progress, [wordId]: introduced(Date.now(), known) } },
    );
  }, []);

  /** Agrega una palabra propia. Sin idioma, va al que se está aprendiendo. */
  const addWord = useCallback((term: string, meaning: string, wordLang?: Lang) => {
    setData((d) => {
      if (!d) return d;
      const word = {
        id: `mias:${Date.now()}`,
        lang: wordLang ?? d.settings.lang,
        term: term.trim(),
        meaning: meaning.trim(),
        native: d.settings.native,
      };
      return { ...d, custom: [word, ...d.custom] };
    });
  }, []);

  const removeWord = useCallback((id: string) => {
    setData((d) => {
      if (!d) return d;
      const { [id]: _removed, ...progress } = d.progress;
      return { ...d, custom: d.custom.filter((w) => w.id !== id), progress, log: d.log.filter((e) => e.id !== id) };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => (d ? { ...d, settings: { ...d.settings, ...patch } } : d));
  }, []);

  const resetProgress = useCallback(() => {
    setData((d) => (d ? { ...d, progress: {}, log: [] } : d));
  }, []);

  return { data, allWords, words, activeWords, answer, introduce, addWord, removeWord, updateSettings, resetProgress };
}

export type Store = ReturnType<typeof useStore>;
