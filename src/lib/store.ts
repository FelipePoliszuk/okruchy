import { useCallback, useEffect, useMemo, useState } from 'react';
import { BUILTIN_WORDS, type Lang, type Word } from '../data/words';
import { loadData, saveData, type AppData, type Settings } from './storage';
import { review } from './srs';

/** Con respuestas escritas se da más tiempo antes de considerar que la palabra todavía cuesta. */
const SLOW_TYPED_MS = 15000;

export function useStore() {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    loadData().then(setData);
  }, []);

  useEffect(() => {
    if (data) saveData(data).catch(() => {});
  }, [data]);

  const lang = data?.settings.lang ?? 'pl';
  const categories = data?.settings.categories;

  /** Todas las palabras de todos los idiomas. Las propias van primero: son las que más interesan. */
  const allWords = useMemo<Word[]>(() => [...(data?.custom ?? []), ...BUILTIN_WORDS], [data?.custom]);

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
  const addWord = useCallback((term: string, es: string, wordLang?: Lang) => {
    setData((d) => {
      if (!d) return d;
      const word: Word = {
        id: `mias:${Date.now()}`,
        lang: wordLang ?? d.settings.lang,
        term: term.trim(),
        es: es.trim(),
        category: 'mias',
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
