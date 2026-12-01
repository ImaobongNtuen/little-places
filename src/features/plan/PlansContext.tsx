import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';

import { getActivity } from '@/data/seed/activities';
import { useMemories } from '@/features/memories/MemoriesContext';
import { newId, usePersistentState } from '@/lib/storage';

export type Plan = {
  id: string;
  title: string;
  /** YYYY-MM-DD, or null for a "Someday" plan. */
  date: string | null;
  time: string | null;
  activityIds: string[];
  status: 'planned' | 'done' | 'cancelled';
  createdAt: string;
};

type PlansState = {
  plans: Plan[];
  addPlan: (p: Pick<Plan, 'title' | 'date' | 'time' | 'activityIds'>) => Plan;
  removePlan: (id: string) => void;
  /** Marks the plan done and logs one private memory per stop. */
  markDone: (id: string) => number;
  resetAll: () => void;
};

const PlansContext = createContext<PlansState | null>(null);

export function PlansProvider({ children }: { children: ReactNode }) {
  const [plans, setPlans, , reset] = usePersistentState<Plan[]>('plans', []);
  const { addMemory } = useMemories();

  const addPlan = useCallback<PlansState['addPlan']>(
    (p) => {
      const plan: Plan = {
        ...p,
        id: newId(),
        status: 'planned',
        createdAt: new Date().toISOString(),
      };
      setPlans((all) => [plan, ...all]);
      return plan;
    },
    [setPlans],
  );

  const removePlan = useCallback(
    (id: string) => setPlans((all) => all.filter((p) => p.id !== id)),
    [setPlans],
  );

  const markDone = useCallback(
    (id: string) => {
      const plan = plans.find((p) => p.id === id);
      if (!plan) return 0;
      plan.activityIds.forEach((activityId) => {
        addMemory({
          title: getActivity(activityId)?.title ?? plan.title,
          note: '',
          felt: null,
          photoUri: null,
          activityId,
          album: plan.title,
        });
      });
      setPlans((all) => all.map((p) => (p.id === id ? { ...p, status: 'done' } : p)));
      return plan.activityIds.length;
    },
    [plans, addMemory, setPlans],
  );

  const value = useMemo<PlansState>(
    () => ({ plans, addPlan, removePlan, markDone, resetAll: reset }),
    [plans, addPlan, removePlan, markDone, reset],
  );

  return <PlansContext.Provider value={value}>{children}</PlansContext.Provider>;
}

export function usePlans() {
  const ctx = useContext(PlansContext);
  if (!ctx) throw new Error('usePlans must be used inside PlansProvider');
  return ctx;
}
