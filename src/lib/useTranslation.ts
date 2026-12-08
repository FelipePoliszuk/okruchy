import { useEffect, useState } from 'react';
import type { Lang } from '../data/words';
import type { Strings } from '../i18n';
import { translate } from './translate';

export type TranslationState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; text: string }
  | { status: 'error' };

/** Traduce el texto al idioma nativo un momento después de que se deja de escribir. */
export function useAutoTranslation(term: string, from: Lang, to: Lang, delayMs = 600): TranslationState {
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
      translate(q, from, to, controller.signal).then((text) => {
        if (controller.signal.aborted) return;
        setState(text ? { status: 'done', text } : { status: 'error' });
      });
    }, delayMs);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, from, to, delayMs]);

  return state;
}

export function translationHint(state: TranslationState, t: Strings): string {
  switch (state.status) {
    case 'loading':
      return t.words.translating;
    case 'done':
      return t.words.translated;
    case 'error':
      return t.words.translateFailed;
    default:
      return '';
  }
}
