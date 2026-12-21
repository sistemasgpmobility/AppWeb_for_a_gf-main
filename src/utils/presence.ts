import { useCallback, useEffect, useMemo, useState } from 'react';
import { PresenceMap, UserName } from '../types';
import { loadJSON, saveJSON } from './storage';

/** Ventana en la que ambos escaneos cuentan como "cercanos". */
export const PRESENCE_WINDOW_MS = 15 * 60 * 1000;
const HEARTBEAT_MS = 60 * 1000;
const KEY = 'presence';

export const partnerOf = (user: UserName): UserName => (user === 'Mateo' ? 'Sofía' : 'Mateo');

/** Lee ?user=mateo | ?user=sofia (acepta tildes y mayúsculas). */
export function readUserFromUrl(): UserName | null {
  try {
    const raw = new URLSearchParams(window.location.search).get('user');
    if (!raw) return null;
    const v = raw.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (v === 'mateo') return 'Mateo';
    if (v === 'sofia') return 'Sofía';
    return null;
  } catch {
    return null;
  }
}

/**
 * Servicio de presencia. Esta versión usa localStorage, por lo que sincroniza
 * pestañas del MISMO navegador (sirve para probar). Para dos teléfonos reales,
 * reemplaza `read` y `mark` por una tabla en Supabase/Firebase
 * (por ejemplo `presence(user, last_seen)`) y `subscribe` por su canal realtime.
 */
export const presenceService = {
  read(): PresenceMap {
    return loadJSON<PresenceMap>(KEY, {});
  },
  mark(user: UserName, at = Date.now()) {
    saveJSON(KEY, { ...presenceService.read(), [user]: at });
  },
  clear() {
    saveJSON(KEY, {});
  },
  subscribe(cb: (map: PresenceMap) => void): () => void {
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key.endsWith(KEY)) cb(presenceService.read());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  },
};

export function usePresence(currentUser: UserName) {
  const [presence, setPresence] = useState<PresenceMap>(() => presenceService.read());
  const [now, setNow] = useState(() => Date.now());

  // Marca al usuario actual al abrir la web / cambiar de identidad, y mantiene el latido mientras la pestaña está visible.
  useEffect(() => {
    const beat = () => {
      if (document.visibilityState === 'visible') {
        presenceService.mark(currentUser);
        setPresence(presenceService.read());
      }
    };
    beat();
    const id = window.setInterval(beat, HEARTBEAT_MS);
    document.addEventListener('visibilitychange', beat);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', beat);
    };
  }, [currentUser]);

  useEffect(() => presenceService.subscribe(setPresence), []);

  // Reloj para que la ventana de 15 minutos expire sola.
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 10_000);
    return () => window.clearInterval(id);
  }, []);

  const isFresh = useCallback(
    (user: UserName) => {
      const ts = presence[user];
      return typeof ts === 'number' && now - ts <= PRESENCE_WINDOW_MS;
    },
    [presence, now]
  );

  const partner = partnerOf(currentUser);
  const selfOnline = isFresh(currentUser);
  const partnerOnline = isFresh(partner);

  const simulatePartnerScan = useCallback(() => {
    presenceService.mark(currentUser);
    presenceService.mark(partner);
    setPresence(presenceService.read());
    setNow(Date.now());
  }, [currentUser, partner]);

  const reset = useCallback(() => {
    presenceService.clear();
    presenceService.mark(currentUser);
    setPresence(presenceService.read());
    setNow(Date.now());
  }, [currentUser]);

  return useMemo(
    () => ({ selfOnline, partnerOnline, bothOnline: selfOnline && partnerOnline, simulatePartnerScan, reset }),
    [selfOnline, partnerOnline, simulatePartnerScan, reset]
  );
}
