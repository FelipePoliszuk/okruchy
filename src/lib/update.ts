import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Application from 'expo-application';

/** El APK de la última versión publicada. La dirección es fija: nunca se usa una que venga en la respuesta. */
export const DOWNLOAD_URL = 'https://github.com/FelipePoliszuk/okruchy/releases/latest/download/okruchy.apk';
const LATEST_URL = 'https://api.github.com/repos/FelipePoliszuk/okruchy/releases/latest';
/** Cada cuánto se vuelve a preguntar mientras la app sigue abierta. */
const CHECK_EVERY = 6 * 60 * 60 * 1000;

/** "v1.12" o "1.12" pasan a [1, 12]. Cualquier otra cosa, null. */
function parseVersion(text: string): number[] | null {
  const m = /^v?(\d+(?:\.\d+)*)$/.exec(text.trim());
  return m ? m[1].split('.').map(Number) : null;
}

/** Si `latest` es más nueva que `installed`. Compara número por número: 1.12 es más nueva que 1.9. */
export function isNewer(latest: string, installed: string): boolean {
  const a = parseVersion(latest);
  const b = parseVersion(installed);
  if (!a || !b) return false;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff > 0;
  }
  return false;
}

/**
 * El número de la última versión publicada en GitHub si es más nueva que la instalada, o null.
 * Solo en Android, donde la app se instala con el APK. Sin conexión no pasa nada: se intenta la próxima vez.
 * `tick` cambia cada vez que se vuelve a la app.
 */
export function useNewVersion(tick: number): string | null {
  const [version, setVersion] = useState<string | null>(null);
  const checkedAt = useRef(0);
  useEffect(() => {
    const installed = Application.nativeApplicationVersion;
    if (Platform.OS !== 'android' || !installed || Date.now() - checkedAt.current < CHECK_EVERY) return;
    checkedAt.current = Date.now();
    fetch(LATEST_URL)
      .then((res) => (res.ok ? (res.json() as Promise<{ tag_name?: unknown }>) : null))
      .then((json) => {
        const tag = json?.tag_name;
        if (typeof tag === 'string') setVersion(isNewer(tag, installed) ? tag.replace(/^v/, '') : null);
      })
      .catch(() => {
        checkedAt.current = 0;
      });
  }, [tick]);
  return version;
}
