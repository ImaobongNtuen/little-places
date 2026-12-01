import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';

import { usePersistentState } from '@/lib/storage';

type MyListState = {
  /** Activities added to My List, in the order they were added. */
  listIds: string[];
  doneIds: string[];
  savedIds: string[];
  isInList: (id: string) => boolean;
  isDone: (id: string) => boolean;
  isSaved: (id: string) => boolean;
  toggleInList: (id: string) => void;
  toggleDone: (id: string) => void;
  toggleSaved: (id: string) => void;
  resetAll: () => void;
};

const MyListContext = createContext<MyListState | null>(null);

const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];

/** Saved on the device until Supabase (M4). Ticking is per activity only — no counters. */
export function MyListProvider({ children }: { children: ReactNode }) {
  const [listIds, setListIds, , resetList] = usePersistentState<string[]>('list', []);
  const [doneIds, setDoneIds, , resetDone] = usePersistentState<string[]>('done', []);
  const [savedIds, setSavedIds, , resetSaved] = usePersistentState<string[]>('saved', []);

  const toggleInList = useCallback((id: string) => setListIds((s) => toggle(s, id)), [setListIds]);
  const toggleDone = useCallback((id: string) => setDoneIds((s) => toggle(s, id)), [setDoneIds]);
  const toggleSaved = useCallback((id: string) => setSavedIds((s) => toggle(s, id)), [setSavedIds]);

  const value = useMemo<MyListState>(
    () => ({
      listIds,
      doneIds,
      savedIds,
      isInList: (id) => listIds.includes(id),
      isDone: (id) => doneIds.includes(id),
      isSaved: (id) => savedIds.includes(id),
      toggleInList,
      toggleDone,
      toggleSaved,
      resetAll: () => {
        resetList();
        resetDone();
        resetSaved();
      },
    }),
    [
      listIds,
      doneIds,
      savedIds,
      toggleInList,
      toggleDone,
      toggleSaved,
      resetList,
      resetDone,
      resetSaved,
    ],
  );

  return <MyListContext.Provider value={value}>{children}</MyListContext.Provider>;
}

export function useMyList() {
  const ctx = useContext(MyListContext);
  if (!ctx) throw new Error('useMyList must be used inside MyListProvider');
  return ctx;
}
