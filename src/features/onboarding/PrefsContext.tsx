import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { usePersistentState } from '@/lib/storage';

export type Coords = { latitude: number; longitude: number };

export type Prefs = {
  onboarded: boolean;
  interests: string[];
  /** Any area or city, typed or found once from location. Optional; never tracked. */
  area: string | null;
  /** Rough centre of that area, to open the map there (missing on older saves). */
  areaCoords?: Coords | null;
  /** A short line about you, shown on your profile (missing on older saves). */
  bio?: string;
  /** One link shown under the bio (https only). */
  bioLink?: string;
  /** Profile cover photo, picked by the user (a local file until Storage is wired up). */
  coverUri?: string | null;
  /** Off by default. */
  notifications: boolean;
};

const DEFAULT_PREFS: Prefs = {
  onboarded: false,
  interests: [],
  area: null,
  areaCoords: null,
  bio: '',
  notifications: false,
};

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
