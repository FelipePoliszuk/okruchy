import { useEffect, useState } from 'react';
import type { Lang } from '../data/words';
import { translateToSpanish } from './translate';

export type TranslationState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; text: string }
  | { status: 'error' };

/** Traduce el texto un momento después de que se deja de escribir. */
export function useAutoTranslation(term: string, lang: Lang, delayMs = 600): TranslationState {
  const [state, setState] = useState<TranslationState>({ status: 'idle' });

  useEffect(() => {
    const q = term.trim();
    if (!q) {
      setState({ status: 'idle' });
      return;
    }
    const controller = new AbortController();
    setState({ status: 'loading' });
    const timer = setTimeout(() => {
      translateToSpanish(q, lang, controller.signal).then((text) => {
        if (controller.signal.aborted) return;
        setState(text ? { status: 'done', text } : { status: 'error' });
      });
    }, delayMs);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, lang, delayMs]);

  return state;
}

export function translationHint(state: TranslationState): string {
  switch (state.status) {
    case 'loading':
      return 'Buscando la traducción…';
    case 'done':
      return 'Traducción automática. Si no te convence, corregila.';
    case 'error':
      return 'No encontré la traducción. Escribila vos.';
    default:
      return '';
  }
}
