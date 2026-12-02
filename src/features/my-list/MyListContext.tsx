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

  const toggleDone = useCallback((id: string) => setDoneIds((s) => toggle(s, id)), [setDoneIds]);
  // The bookmark is My List. Older "saved" ids are folded in so nothing saved goes missing.
  const toggleSaved = useCallback(
    (id: string) => {
      const saved = listIds.includes(id) || savedIds.includes(id);
      setSavedIds((s) => s.filter((x) => x !== id));
      setListIds((s) => (saved ? s.filter((x) => x !== id) : s.includes(id) ? s : [...s, id]));
    },
    [listIds, savedIds, setListIds, setSavedIds],
  );
  const toggleInList = toggleSaved;
  const allListIds = useMemo(
    () => [...listIds, ...savedIds.filter((id) => !listIds.includes(id))],
    [listIds, savedIds],
  );

  const value = useMemo<MyListState>(
    () => ({
      listIds: allListIds,
      doneIds,
      savedIds,
      isInList: (id) => allListIds.includes(id),
      isDone: (id) => doneIds.includes(id),
      isSaved: (id) => allListIds.includes(id),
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
      allListIds,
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
