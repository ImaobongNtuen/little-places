import { describe, expect, it } from '@jest/globals';

import { monthGrid, outingStats, outingsHeadline, weekDays, wentOutOn } from './outings';

// Wednesday 14 May 2025 (local time).
const today = new Date(2025, 4, 14, 12);

describe('weekDays', () => {
  it('returns the Monday-to-Sunday week around today', () => {
    expect(weekDays(today).map((d) => d.getDate())).toEqual([12, 13, 14, 15, 16, 17, 18]);
  });

  it('treats Sunday as the end of the week, not the start', () => {
    const sunday = new Date(2025, 4, 18, 9);
    expect(weekDays(sunday).map((d) => d.getDate())).toEqual([12, 13, 14, 15, 16, 17, 18]);
  });
});

describe('monthGrid', () => {
  it('pads the start so the 1st lands on its weekday', () => {
    const grid = monthGrid(today); // 1 May 2025 is a Thursday
    expect(grid.slice(0, 4)).toEqual([null, null, null, null]);
    expect(grid[4]?.getDate()).toBe(1);
    expect(grid.filter(Boolean)).toHaveLength(31);
  });
});

describe('outingStats', () => {
  const dates = [
    new Date(2025, 4, 12, 18), // Mon this week
    new Date(2025, 4, 12, 20), // same day, second outing
    new Date(2025, 4, 3), // earlier this month
    new Date(2025, 0, 20), // January
    new Date(2024, 11, 31), // last year
  ];
  const stats = outingStats(dates, today);

  it('counts outings per week, month and year', () => {
    expect(stats.week).toBe(2);
    expect(stats.month).toBe(3);
    expect(stats.year).toBe(4);
    expect(stats.perMonth[0]).toBe(1);
    expect(stats.perMonth[4]).toBe(3);
  });

  it('knows which days had an outing', () => {
    expect(wentOutOn(stats, new Date(2025, 4, 12))).toBe(true);
    expect(wentOutOn(stats, new Date(2025, 4, 13))).toBe(false);
  });
});

describe('outingsHeadline', () => {
  it('is encouraging, never guilt-trippy', () => {
    expect(outingsHeadline(0, 'week')).toBe('A fresh week. Where to first?');
    expect(outingsHeadline(1, 'month')).toBe('You went out 1 time this month');
    expect(outingsHeadline(3, 'year')).toBe('You went out 3 times this year');
  });
});
