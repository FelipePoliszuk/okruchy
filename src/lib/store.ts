import { useCallback, useEffect, useMemo, useState } from 'react';
import { BUILTIN_WORDS, type Word } from '../data/words';
import { loadData, saveData, type AppData, type Settings } from './storage';
import { review } from './srs';

export function useStore() {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    loadData().then(setData);
  }, []);

  useEffect(() => {
    if (data) saveData(data).catch(() => {});
  }, [data]);

  /** Las palabras propias van primero: son las que más interesan. */
  const words = useMemo<Word[]>(() => [...(data?.custom ?? []), ...BUILTIN_WORDS], [data?.custom]);

  const answer = useCallback((wordId: string, correct: boolean, elapsedMs: number) => {
    setData((d) => {
      if (!d) return d;
      const next = review(d.progress[wordId], correct, elapsedMs, Date.now());
      return { ...d, progress: { ...d.progress, [wordId]: next } };
    });
  }, []);

  const addWord = useCallback((pl: string, es: string) => {
    const word: Word = { id: `mias:${Date.now()}`, pl: pl.trim(), es: es.trim(), category: 'mias' };
    setData((d) => (d ? { ...d, custom: [word, ...d.custom] } : d));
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

  return { data, words, answer, addWord, removeWord, updateSettings, resetProgress };
}

export type Store = ReturnType<typeof useStore>;
