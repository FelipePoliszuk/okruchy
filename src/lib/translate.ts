import type { Lang } from '../data/words';

/**
 * Traduce con MyMemory, un servicio gratuito que no pide clave.
 * Devuelve null si no hay conexión o el servicio no encontró nada.
 */
export async function translate(text: string, from: Lang, to: Lang, signal?: AbortSignal): Promise<string | null> {
  const q = text.trim();
  if (!q || from === to) return null;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${from}|${to}`;
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const json = (await res.json()) as { responseStatus?: number; responseData?: { translatedText?: unknown } };
    const out = json.responseData?.translatedText;
    if (json.responseStatus !== 200 || typeof out !== 'string' || !out.trim()) return null;
    // Si se mandó una palabra suelta, el servicio a veces le agrega signos ("¡gracias!").
    const clean = /[?!]$/.test(q) ? out.trim() : out.trim().replace(/^[¡¿]?(.*?)[!?.]?$/, '$1');
    return q[0] === q[0].toLowerCase() ? clean.charAt(0).toLowerCase() + clean.slice(1) : clean;
  } catch {
    return null;
  }
}
