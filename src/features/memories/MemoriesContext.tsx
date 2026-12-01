import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';

import { newId, usePersistentState } from '@/lib/storage';

export type Visibility = 'private' | 'public';

export type Memory = {
  id: string;
  title: string;
  note: string;
  felt: string | null;
  isFavourite: boolean;
  /** Private by default. Public = shown in Explore; can be undone any time. */
  visibility: Visibility;
  photoUri: string | null;
  activityId: string | null;
  /** Album this memory belongs to (e.g. the plan it came from). Null = grouped by month. */
  album?: string | null;
  completedAt: string; // ISO
};

export type NewMemory = Omit<Memory, 'id' | 'completedAt' | 'isFavourite' | 'visibility'> &
  Partial<Pick<Memory, 'isFavourite' | 'visibility' | 'completedAt'>>;

type MemoriesState = {
  memories: Memory[];
  loaded: boolean;
  addMemory: (m: NewMemory) => Memory;
  updateMemory: (id: string, patch: Partial<Memory>) => void;
  removeMemory: (id: string) => void;
  getMemory: (id: string) => Memory | undefined;
  resetAll: () => void;
};

const MemoriesContext = createContext<MemoriesState | null>(null);

export function MemoriesProvider({ children }: { children: ReactNode }) {
  const [memories, setMemories, loaded, reset] = usePersistentState<Memory[]>('memories', []);

  const addMemory = useCallback(
    (m: NewMemory) => {
      const memory: Memory = {
        isFavourite: false,
        visibility: 'private',
        completedAt: new Date().toISOString(),
        ...m,
        id: newId(),
      };
      setMemories((all) => [memory, ...all]);
      return memory;
    },
    [setMemories],
  );

  const updateMemory = useCallback(
    (id: string, patch: Partial<Memory>) =>
      setMemories((all) => all.map((m) => (m.id === id ? { ...m, ...patch } : m))),
    [setMemories],
  );

  const removeMemory = useCallback(
    (id: string) => setMemories((all) => all.filter((m) => m.id !== id)),
    [setMemories],
  );

  const value = useMemo<MemoriesState>(
    () => ({
      memories,
      loaded,
      addMemory,
      updateMemory,
      removeMemory,
      getMemory: (id) => memories.find((m) => m.id === id),
      resetAll: reset,
    }),
    [memories, loaded, addMemory, updateMemory, removeMemory, reset],
  );

  return <MemoriesContext.Provider value={value}>{children}</MemoriesContext.Provider>;
}

export function useMemories() {
  const ctx = useContext(MemoriesContext);
  if (!ctx) throw new Error('useMemories must be used inside MemoriesProvider');
  return ctx;
}
