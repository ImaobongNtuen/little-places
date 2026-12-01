import type { Activity, Budget, Mood, Setting, TimeBucket } from '@/data/seed/types';

export type WhimAnswers = {
  time: TimeBucket;
  budget: Budget | 'flexible';
  mood: Mood;
  setting: Setting; // 'either' matches everything
};

export type WhimResult =
  | { kind: 'match'; activities: Activity[]; fudgedMood: false }
  | { kind: 'match'; activities: Activity[]; fudgedMood: true }
  | { kind: 'none' };

const TIME_ORDER: TimeBucket[] = ['under1h', '1to2h', '2to3h', 'halfDay'];
const BUDGET_ORDER: Budget[] = ['free', 'low', 'moderate'];

/** Fits in the time you have: activity time ≤ chosen time. */
function fitsTime(a: Activity, time: TimeBucket) {
  return TIME_ORDER.indexOf(a.timeBucket) <= TIME_ORDER.indexOf(time);
}

/** Flexible = any; otherwise activity budget ≤ chosen (Free < Low < Moderate). */
function fitsBudget(a: Activity, budget: WhimAnswers['budget']) {
  return budget === 'flexible' || BUDGET_ORDER.indexOf(a.budget) <= BUDGET_ORDER.indexOf(budget);
}

/** "Either" on either side matches. */
function fitsSetting(a: Activity, setting: Setting) {
  return setting === 'either' || a.setting === 'either' || a.setting === setting;
}

/**
 * On a Whim (no AI in v1): filter published activities by time, budget, setting and mood.
 * If nothing matches, drop mood and flag it ("we fudged the vibe a bit"); if still nothing,
 * return the no-match state.
 */
export function findWhimMatches(all: Activity[], answers: WhimAnswers): WhimResult {
  const base = all.filter(
    (a) =>
      a.status === 'published' &&
      fitsTime(a, answers.time) &&
      fitsBudget(a, answers.budget) &&
      fitsSetting(a, answers.setting),
  );
  const withMood = base.filter((a) => a.moods.includes(answers.mood));
  if (withMood.length > 0) return { kind: 'match', activities: withMood, fudgedMood: false };
  if (base.length > 0) return { kind: 'match', activities: base, fudgedMood: true };
  return { kind: 'none' };
}

/** Fisher–Yates shuffle so "Try another" cycles through every match without repeats. */
export function shuffled<T>(items: T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
