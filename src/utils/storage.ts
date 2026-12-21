import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Capa de persistencia. Hoy usa localStorage.
 * Para migrar a Supabase/Firebase solo hay que cambiar `loadJSON` y `saveJSON`
 * (por ejemplo, leer/escribir una fila por clave) y mantener la misma firma.
 */
const PREFIX = 'between-us:v1:';

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Devuelve false si el navegador rechazó la escritura (cuota llena, modo privado, etc.). */
export function saveJSON<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function usePersistentState<T>(
  key: string,
  initial: T | (() => T),
  onError?: (key: string) => void
) {
  const [state, setState] = useState<T>(() =>
    loadJSON<T>(key, typeof initial === 'function' ? (initial as () => T)() : initial)
  );
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    if (!saveJSON(key, state)) onErrorRef.current?.(key);
  }, [key, state]);

  return [state, setState] as const;
}

/** Reduce una foto a un JPEG de máximo `maxSide` px para que quepa en localStorage. */
export function compressImage(file: File, maxSide = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas no disponible'));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo leer la imagen'));
    };
    img.src = url;
  });
}

export function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
