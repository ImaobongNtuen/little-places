import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';

import { useThingsDone } from '@/features/done/ThingsDoneContext';
import { useMemories } from '@/features/memories/MemoriesContext';
import { newId, usePersistentState } from '@/lib/storage';

export type Plan = {
  id: string;
  title: string;
  /** YYYY-MM-DD, or null for a "Someday" plan. */
  date: string | null;
  time: string | null;
  activityIds: string[];
  /** Who's coming (names or @handles until accounts exist). */
  people: string[];
  status: 'planned' | 'done' | 'cancelled';
  createdAt: string;
};

export type NewPlan = Pick<Plan, 'title' | 'date' | 'time' | 'activityIds'> &
  Partial<Pick<Plan, 'people'>>;

export type Completion = {
  photoUris: string[];
  people: string[];
  note: string;
  felt: string | null;
  shared: boolean;
};

type PlansState = {
  plans: Plan[];
  getPlan: (id: string) => Plan | undefined;
  addPlan: (p: NewPlan) => Plan;
  updatePlan: (id: string, patch: Partial<Omit<Plan, 'id'>>) => void;
  addStop: (planId: string, activityId: string) => void;
  removePlan: (id: string) => void;
  /**
   * Finishes a plan. With photos it becomes a memory (with its people); without photos it
   * goes to "Things done" on the profile instead. Returns which one happened.
   */
  completePlan: (id: string, c: Completion) => 'memory' | 'done' | null;
  resetAll: () => void;
};

const PlansContext = createContext<PlansState | null>(null);

/** Plans saved by earlier versions have no people. */
type StoredPlan = Omit<Plan, 'people'> & { people?: string[] };

export function PlansProvider({ children }: { children: ReactNode }) {
  const [stored, setStored, , reset] = usePersistentState<StoredPlan[]>('plans', []);
  const plans = useMemo<Plan[]>(
    () => stored.map((p) => ({ ...p, people: p.people ?? [] })),
    [stored],
  );
  const { addMemory } = useMemories();
  const { addDone } = useThingsDone();

  const addPlan = useCallback(
    (p: NewPlan) => {
      const plan: Plan = {
        people: [],
        ...p,
        id: newId(),
        status: 'planned',
        createdAt: new Date().toISOString(),
      };
      setStored((all) => [plan, ...all]);
      return plan;
    },
    [setStored],
  );

  const updatePlan = useCallback(
    (id: string, patch: Partial<Omit<Plan, 'id'>>) =>
      setStored((all) => all.map((p) => (p.id === id ? { ...p, ...patch } : p))),
    [setStored],
  );

  const addStop = useCallback(
    (planId: string, activityId: string) =>
      setStored((all) =>
        all.map((p) =>
          p.id === planId && !p.activityIds.includes(activityId)
            ? { ...p, activityIds: [...p.activityIds, activityId] }
            : p,
        ),
      ),
    [setStored],
  );

  const removePlan = useCallback(
    (id: string) => setStored((all) => all.filter((p) => p.id !== id)),
    [setStored],
  );

  const completePlan = useCallback(
    (id: string, c: Completion) => {
      const plan = plans.find((p) => p.id === id);
      if (!plan) return null;
      let result: 'memory' | 'done';
      if (c.photoUris.length > 0) {
        addMemory({
          title: plan.title,
          note: c.note,
          felt: c.felt,
          photoUris: c.photoUris,
          people: c.people,
          activityId: plan.activityIds[0] ?? null,
          album: plan.title,
          visibility: c.shared ? 'public' : 'private',
        });
        result = 'memory';
      } else {
        addDone({
          title: plan.title,
          activityIds: plan.activityIds,
          people: c.people,
          planId: plan.id,
        });
        result = 'done';
      }
      setStored((all) => all.map((p) => (p.id === id ? { ...p, status: 'done' } : p)));
      return result;
    },
    [plans, addMemory, addDone, setStored],
  );

  const value = useMemo<PlansState>(
    () => ({
      plans,
      getPlan: (id) => plans.find((p) => p.id === id),
      addPlan,
      updatePlan,
      addStop,
      removePlan,
      completePlan,
      resetAll: reset,
    }),
    [plans, addPlan, updatePlan, addStop, removePlan, completePlan, reset],
  );

  return <PlansContext.Provider value={value}>{children}</PlansContext.Provider>;
}

export function usePlans() {
  const ctx = useContext(PlansContext);
  if (!ctx) throw new Error('usePlans must be used inside PlansProvider');
  return ctx;
}
