import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { usePersistentState } from '@/lib/storage';

export type Prefs = {
  onboarded: boolean;
  interests: string[];
  /** Manually chosen area. Location is optional and never tracked. */
  area: string | null;
  /** Off by default. */
  notifications: boolean;
};

const DEFAULT_PREFS: Prefs = { onboarded: false, interests: [], area: null, notifications: false };

type PrefsState = {
  prefs: Prefs;
  loaded: boolean;
  updatePrefs: (patch: Partial<Prefs>) => void;
  resetAll: () => void;
};

const PrefsContext = createContext<PrefsState | null>(null);

export const INTERESTS = [
  'Food & drinks',
  'Getting active',
  'Art & making',
  'Nights out',
  'Nature & outdoors',
  'Beach days',
  'Culture & history',
  'Music & dancing',
  'Quiet time alone',
  'Games & friends',
  'Doing good',
];

export const AREAS = [
  'Yaba',
  'Surulere',
  'Ikeja',
  'Victoria Island',
  'Lekki',
  'Ikoyi',
  'Ajah',
  'Gbagada',
  'Maryland',
  'Festac',
];

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs, loaded, reset] = usePersistentState<Prefs>('prefs', DEFAULT_PREFS);

  const value = useMemo<PrefsState>(
    () => ({
      prefs,
      loaded,
      updatePrefs: (patch) => setPrefs((p) => ({ ...p, ...patch })),
      resetAll: reset,
    }),
    [prefs, loaded, setPrefs, reset],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}
