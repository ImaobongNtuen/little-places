import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';

import { newId, usePersistentState } from '@/lib/storage';

/** Journal entries are always private. There is no code path that shares them. */
export type JournalEntry = {
  id: string;
  body: string;
  prompt: string | null;
  memoryId: string | null;
  createdAt: string;
};

type JournalState = {
  entries: JournalEntry[];
  addEntry: (e: Pick<JournalEntry, 'body' | 'prompt' | 'memoryId'>) => void;
  removeEntry: (id: string) => void;
  resetAll: () => void;
};

const JournalContext = createContext<JournalState | null>(null);

export const JOURNAL_PROMPTS = [
  'What made you smile today?',
  'Where did you feel most like yourself this week?',
  'Describe a little moment you want to remember.',
  'What’s something new you noticed today?',
  'Who would you love to do something fun with soon?',
  'What did today taste, sound or smell like?',
  'What’s one small thing you’re looking forward to?',
];

export function promptForToday(date = new Date()) {
  const day = Math.floor(date.getTime() / 86_400_000);
  return JOURNAL_PROMPTS[day % JOURNAL_PROMPTS.length] ?? JOURNAL_PROMPTS[0]!;
}

export function JournalProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries, , reset] = usePersistentState<JournalEntry[]>('journal', []);

  const addEntry = useCallback<JournalState['addEntry']>(
    (e) =>
      setEntries((all) => [{ ...e, id: newId(), createdAt: new Date().toISOString() }, ...all]),
    [setEntries],
  );
  const removeEntry = useCallback(
    (id: string) => setEntries((all) => all.filter((e) => e.id !== id)),
    [setEntries],
  );

  const value = useMemo<JournalState>(
    () => ({ entries, addEntry, removeEntry, resetAll: reset }),
    [entries, addEntry, removeEntry, reset],
  );

  return <JournalContext.Provider value={value}>{children}</JournalContext.Provider>;
}

export function useJournal() {
  const ctx = useContext(JournalContext);
  if (!ctx) throw new Error('useJournal must be used inside JournalProvider');
  return ctx;
}
