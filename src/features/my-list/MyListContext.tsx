import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

type MyListState = {
  /** Activities added to My List, in the order they were added. */
  listIds: string[];
  doneIds: Set<string>;
  savedIds: Set<string>;
  isInList: (id: string) => boolean;
  isSaved: (id: string) => boolean;
  toggleInList: (id: string) => void;
  toggleDone: (id: string) => void;
  toggleSaved: (id: string) => void;
};

const MyListContext = createContext<MyListState | null>(null);

function toggle(set: Set<string>, id: string) {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

/**
 * On-device only until Supabase (M4). From then on, guests are asked to sign up before saving.
 */
export function MyListProvider({ children }: { children: ReactNode }) {
  const [listIds, setListIds] = useState<string[]>([]);
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const toggleInList = useCallback((id: string) => {
    setListIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }, []);
  const toggleDone = useCallback((id: string) => setDoneIds((s) => toggle(s, id)), []);
  const toggleSaved = useCallback((id: string) => setSavedIds((s) => toggle(s, id)), []);

  const value = useMemo<MyListState>(
    () => ({
      listIds,
      doneIds,
      savedIds,
      isInList: (id) => listIds.includes(id),
      isSaved: (id) => savedIds.has(id),
      toggleInList,
      toggleDone,
      toggleSaved,
    }),
    [listIds, doneIds, savedIds, toggleInList, toggleDone, toggleSaved],
  );

  return <MyListContext.Provider value={value}>{children}</MyListContext.Provider>;
}

export function useMyList() {
  const ctx = useContext(MyListContext);
  if (!ctx) throw new Error('useMyList must be used inside MyListProvider');
  return ctx;
}
