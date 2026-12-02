import type { Activity, Budget, TimeBucket } from '@/data/seed/types';

const BUDGET_ORDER: Budget[] = ['free', 'low', 'moderate'];
const TIME_ORDER: TimeBucket[] = ['under1h', '1to2h', '2to3h', 'halfDay'];
const TIME_SHORT: Record<TimeBucket, [number, number | null]> = {
  under1h: [0, 1],
  '1to2h': [1, 2],
  '2to3h': [2, 3],
  halfDay: [4, null],
};

/** "Free", "Mostly free", "Low cost", "Up to moderate" — from the ideas inside a collection. */
export function budgetSummary(items: Pick<Activity, 'budget'>[]): string | null {
  if (items.length === 0) return null;
  const free = items.filter((a) => a.budget === 'free').length;
  if (free === items.length) return 'Free';
  if (free / items.length >= 0.5) return 'Mostly free';
  const max = items.reduce((m, a) => Math.max(m, BUDGET_ORDER.indexOf(a.budget)), 0);
  return max <= 1 ? 'Low cost' : 'Up to moderate';
}

/** "Under 1 hr", "1–3 hrs", "Up to half a day" — the spread of time the ideas take. */
export function timeSummary(items: Pick<Activity, 'timeBucket'>[]): string | null {
  if (items.length === 0) return null;
  const idx = items.map((a) => TIME_ORDER.indexOf(a.timeBucket));
  const lo = TIME_ORDER[Math.min(...idx)]!;
  const hi = TIME_ORDER[Math.max(...idx)]!;
  if (hi === 'halfDay') return 'Up to half a day';
  const from = TIME_SHORT[lo][0];
  const to = TIME_SHORT[hi][1];
  if (from === 0) return to === 1 ? 'Under 1 hr' : `Under ${to} hrs`;
  return `${from}–${to} hrs`;
}
