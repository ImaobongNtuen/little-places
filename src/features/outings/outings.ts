// "How often have I gone out?" — every finished outing counts: memories (outings with photos)
// and things done (outings without photos). Everything is computed in local time.

export type Period = 'week' | 'month' | 'year';

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** Monday-start week containing `today`, as 7 dates (Mon … Sun). */
export function weekDays(today: Date): Date[] {
  const start = startOfDay(today);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

/** Every day of `today`'s month, with leading nulls so the grid starts on Sunday. */
export function monthGrid(today: Date): (Date | null)[] {
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  const days = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return [
    ...Array<null>(first.getDay()).fill(null),
    ...Array.from(
      { length: days },
      (_, i) => new Date(today.getFullYear(), today.getMonth(), i + 1),
    ),
  ];
}

export type OutingStats = {
  /** Days (local) that had at least one outing. */
  days: Set<string>;
  week: number;
  month: number;
  year: number;
  /** Outings per month of `today`'s year, Jan..Dec. */
  perMonth: number[];
};

export function outingStats(dates: Date[], today: Date): OutingStats {
  const week = new Set(weekDays(today).map(dayKey));
  const stats: OutingStats = {
    days: new Set(),
    week: 0,
    month: 0,
    year: 0,
    perMonth: Array(12).fill(0),
  };
  for (const d of dates) {
    stats.days.add(dayKey(d));
    if (week.has(dayKey(d))) stats.week++;
    if (d.getFullYear() === today.getFullYear()) {
      stats.year++;
      stats.perMonth[d.getMonth()] = (stats.perMonth[d.getMonth()] ?? 0) + 1;
      if (d.getMonth() === today.getMonth()) stats.month++;
    }
  }
  return stats;
}

export function wentOutOn(stats: OutingStats, d: Date) {
  return stats.days.has(dayKey(d));
}

/** Warm, never guilt-trippy summary line. */
export function outingsHeadline(count: number, period: Period) {
  const span = period === 'week' ? 'this week' : period === 'month' ? 'this month' : 'this year';
  if (count === 0) {
    return period === 'week'
      ? 'A fresh week. Where to first?'
      : `Nothing logged ${span} yet — no rush.`;
  }
  return `You went out ${count} ${count === 1 ? 'time' : 'times'} ${span}`;
}
