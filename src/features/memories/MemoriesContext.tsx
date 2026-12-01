import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';

import { newId, usePersistentState } from '@/lib/storage';

export type Visibility = 'private' | 'public';

/**
 * A memory always has at least one photo — an outing finished without photos becomes a
 * "thing done" on your profile instead (see ThingsDoneContext).
 */
export type Memory = {
  id: string;
  title: string;
  note: string;
  felt: string | null;
  isFavourite: boolean;
  /** Private by default. Public = shown in Explore; can be undone any time. */
  visibility: Visibility;
  /** Compressed local photo URIs, in order. */
  photoUris: string[];
  /** People who were there (names or @handles until accounts exist). */
  people: string[];
  activityId: string | null;
  /** Album this memory belongs to (e.g. the plan it came from). Null = grouped by month. */
  album?: string | null;
  completedAt: string; // ISO
};

export type NewMemory = Omit<
  Memory,
  'id' | 'completedAt' | 'isFavourite' | 'visibility' | 'people'
> &
  Partial<Pick<Memory, 'isFavourite' | 'visibility' | 'completedAt' | 'people'>>;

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

/** Memories saved by earlier versions had a single `photoUri` and no people. */
type StoredMemory = Omit<Memory, 'photoUris' | 'people'> & {
  photoUris?: string[];
  people?: string[];
  photoUri?: string | null;
};

function upgrade(m: StoredMemory): Memory {
  const { photoUri, ...rest } = m;
  return {
    ...rest,
    photoUris: m.photoUris ?? (photoUri ? [photoUri] : []),
    people: m.people ?? [],
  };
}

export function MemoriesProvider({ children }: { children: ReactNode }) {
  const [stored, setStored, loaded, reset] = usePersistentState<StoredMemory[]>('memories', []);
  const memories = useMemo(() => stored.map(upgrade), [stored]);

  const addMemory = useCallback(
    (m: NewMemory) => {
      const memory: Memory = {
        isFavourite: false,
        visibility: 'private',
        completedAt: new Date().toISOString(),
        people: [],
        ...m,
        id: newId(),
      };
      setStored((all) => [memory, ...all]);
      return memory;
    },
    [setStored],
  );

  const updateMemory = useCallback(
    (id: string, patch: Partial<Memory>) =>
      setStored((all) => all.map((m) => (m.id === id ? { ...upgrade(m), ...patch } : m))),
    [setStored],
  );

  const removeMemory = useCallback(
    (id: string) => setStored((all) => all.filter((m) => m.id !== id)),
    [setStored],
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
