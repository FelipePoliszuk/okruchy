import { useEffect } from 'react';
import { requireOptionalNativeModule, type NativeModule } from 'expo';

type TextIntentEvents = { onText: (event: { text: string }) => void };

declare class TextIntentModule extends NativeModule<TextIntentEvents> {
  getInitialText(): string | null;
}

// No existe en Expo Go ni en iOS: ahí simplemente no llega texto de otras apps.
const native = requireOptionalNativeModule<TextIntentModule>('TextIntent');

export const textIntentSupported = native !== null;

/**
 * Llama a `onText` con el texto que se mandó a la app desde otra (seleccionar texto y
 * elegir Okruchy, o Compartir), tanto si la abrió desde cero como si ya estaba abierta.
 * `enabled` permite esperar a que la app termine de cargar antes de recibirlo.
 */
export function useIncomingText(onText: (text: string) => void, enabled = true) {
  useEffect(() => {
    if (!native || !enabled) return;
    const initial = native.getInitialText();
    if (initial) onText(initial);
    const sub = native.addListener('onText', ({ text }) => onText(text));
    return () => sub.remove();
  }, [onText, enabled]);
}
