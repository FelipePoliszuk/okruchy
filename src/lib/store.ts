import { useCallback, useEffect, useMemo, useState } from 'react';
import { builtinWordsFor, type Lang, type Word } from '../data/words';
import { deviceLang } from '../i18n';
import { loadData, saveData, type AppData, type Settings } from './storage';
import { review } from './srs';

/** Con respuestas escritas se da más tiempo antes de considerar que la palabra todavía cuesta. */
const SLOW_TYPED_MS = 15000;

export function useStore() {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    loadData(deviceLang()).then(setData);
  }, []);

  useEffect(() => {
    if (data) saveData(data).catch(() => {});
  }, [data]);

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
      const next = review(d.progress[wordId], correct, elapsedMs, Date.now(), typed ? SLOW_TYPED_MS : undefined);
      return { ...d, progress: { ...d.progress, [wordId]: next } };
    });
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
      return { ...d, custom: d.custom.filter((w) => w.id !== id), progress };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => (d ? { ...d, settings: { ...d.settings, ...patch } } : d));
  }, []);

  const resetProgress = useCallback(() => {
    setData((d) => (d ? { ...d, progress: {} } : d));
  }, []);

  return { data, allWords, words, activeWords, answer, addWord, removeWord, updateSettings, resetProgress };
}

export type Store = ReturnType<typeof useStore>;
