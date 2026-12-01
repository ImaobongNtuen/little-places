import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';

import { newId, usePersistentState } from '@/lib/storage';

/** A bucket list the person made themselves ("Before I'm 30", "Rainy days"…). Private. */
export type UserList = {
  id: string;
  name: string;
  activityIds: string[];
  createdAt: string;
};

type ListsState = {
  lists: UserList[];
  createList: (name: string, firstActivityId?: string) => UserList;
  renameList: (id: string, name: string) => void;
  removeList: (id: string) => void;
  toggleInList: (listId: string, activityId: string) => void;
  getList: (id: string) => UserList | undefined;
  resetAll: () => void;
};

const ListsContext = createContext<ListsState | null>(null);

export function ListsProvider({ children }: { children: ReactNode }) {
  const [lists, setLists, , reset] = usePersistentState<UserList[]>('lists', []);

  const createList = useCallback(
    (name: string, firstActivityId?: string) => {
      const list: UserList = {
        id: newId(),
        name: name.trim(),
        activityIds: firstActivityId ? [firstActivityId] : [],
        createdAt: new Date().toISOString(),
      };
      setLists((all) => [list, ...all]);
      return list;
    },
    [setLists],
  );

  const renameList = useCallback(
    (id: string, name: string) =>
      setLists((all) => all.map((l) => (l.id === id ? { ...l, name: name.trim() } : l))),
    [setLists],
  );

  const removeList = useCallback(
    (id: string) => setLists((all) => all.filter((l) => l.id !== id)),
    [setLists],
  );

  const toggleInList = useCallback(
    (listId: string, activityId: string) =>
      setLists((all) =>
        all.map((l) =>
          l.id !== listId
            ? l
            : {
                ...l,
                activityIds: l.activityIds.includes(activityId)
                  ? l.activityIds.filter((a) => a !== activityId)
                  : [...l.activityIds, activityId],
              },
        ),
      ),
    [setLists],
  );

  const value = useMemo<ListsState>(
    () => ({
      lists,
      createList,
      renameList,
      removeList,
      toggleInList,
      getList: (id) => lists.find((l) => l.id === id),
      resetAll: reset,
    }),
    [lists, createList, renameList, removeList, toggleInList, reset],
  );

  return <ListsContext.Provider value={value}>{children}</ListsContext.Provider>;
}

export function useLists() {
  const ctx = useContext(ListsContext);
  if (!ctx) throw new Error('useLists must be used inside ListsProvider');
  return ctx;
}
