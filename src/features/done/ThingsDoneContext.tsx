import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';

import { newId, usePersistentState } from '@/lib/storage';

/** An outing finished without photos: it shows on your profile under "Things done". */
export type DoneItem = {
  id: string;
  title: string;
  activityIds: string[];
  people: string[];
  planId: string | null;
  doneAt: string; // ISO
};

type ThingsDoneState = {
  doneItems: DoneItem[];
  addDone: (d: Omit<DoneItem, 'id' | 'doneAt'> & { doneAt?: string }) => DoneItem;
  removeDone: (id: string) => void;
  resetAll: () => void;
};

const ThingsDoneContext = createContext<ThingsDoneState | null>(null);

export function ThingsDoneProvider({ children }: { children: ReactNode }) {
  const [doneItems, setDoneItems, , reset] = usePersistentState<DoneItem[]>('done-items', []);

  const addDone = useCallback<ThingsDoneState['addDone']>(
    (d) => {
      const item: DoneItem = { doneAt: new Date().toISOString(), ...d, id: newId() };
      setDoneItems((all) => [item, ...all]);
      return item;
    },
    [setDoneItems],
  );

  const removeDone = useCallback(
    (id: string) => setDoneItems((all) => all.filter((d) => d.id !== id)),
    [setDoneItems],
  );

  const value = useMemo(
    () => ({ doneItems, addDone, removeDone, resetAll: reset }),
    [doneItems, addDone, removeDone, reset],
  );

  return <ThingsDoneContext.Provider value={value}>{children}</ThingsDoneContext.Provider>;
}

export function useThingsDone() {
  const ctx = useContext(ThingsDoneContext);
  if (!ctx) throw new Error('useThingsDone must be used inside ThingsDoneProvider');
  return ctx;
}
