import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIX = 'lp:';

/** All keys this app writes, so "delete my data" can wipe them. */
export async function clearAllLocalData() {
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(keys.filter((k) => k.startsWith(PREFIX)));
}

/**
 * useState that survives app restarts (on-device only, until Supabase arrives).
 * Returns [value, setValue, loaded].
 */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const initialRef = useRef(initial);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(PREFIX + key)
      .then((raw) => {
        if (!cancelled && raw != null) setValue(JSON.parse(raw) as T);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, [key]);

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        AsyncStorage.setItem(PREFIX + key, JSON.stringify(resolved)).catch(() => {});
        return resolved;
      });
    },
    [key],
  );

  const reset = useCallback(() => setValue(initialRef.current), []);

  return [value, set, loaded, reset] as const;
}

export function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
