import { describe, expect, it } from '@jest/globals';

import type { Activity } from '@/data/seed/types';

import { findWhimMatches, shuffled, type WhimAnswers } from './match';

function activity(overrides: Partial<Activity>): Activity {
  return {
    id: 'a',
    title: 'A',
    description: '',
    category: 'outdoors',
    tags: [],
    moods: ['chill'],
    timeBucket: '1to2h',
    budget: 'free',
    setting: 'outdoor',
    company: 'any',
    steps: [],
    goodToKnow: '',
    image: 'garden',
    status: 'published',
    ...overrides,
  };
}

const answers: WhimAnswers = { time: '1to2h', budget: 'low', mood: 'chill', setting: 'outdoor' };

describe('findWhimMatches', () => {
  it('matches on time, budget, setting and mood', () => {
    const all = [activity({ id: 'yes' }), activity({ id: 'wrong-mood', moods: ['active'] })];
    const result = findWhimMatches(all, answers);
    expect(result).toEqual({ kind: 'match', activities: [all[0]], fudgedMood: false });
  });

  it('only includes activities that fit in the time available', () => {
    const all = [
      activity({ id: 'short', timeBucket: 'under1h' }),
      activity({ id: 'long', timeBucket: 'halfDay' }),
    ];
    const result = findWhimMatches(all, answers);
    expect(result.kind === 'match' && result.activities.map((a) => a.id)).toEqual(['short']);
  });

  it('treats budget as a ceiling, and flexible as any', () => {
    const all = [
      activity({ id: 'free' }),
      activity({ id: 'low', budget: 'low' }),
      activity({ id: 'mod', budget: 'moderate' }),
    ];
    const low = findWhimMatches(all, answers);
    expect(low.kind === 'match' && low.activities.map((a) => a.id)).toEqual(['free', 'low']);
    const flexible = findWhimMatches(all, { ...answers, budget: 'flexible' });
    expect(flexible.kind === 'match' && flexible.activities).toHaveLength(3);
  });

  it('lets "either" match indoor and outdoor', () => {
    const all = [activity({ id: 'in', setting: 'indoor' }), activity({ id: 'out' })];
    const result = findWhimMatches(all, { ...answers, setting: 'either' });
    expect(result.kind === 'match' && result.activities).toHaveLength(2);
  });

  it('drops the mood and flags it when nothing matches the vibe', () => {
    const all = [activity({ id: 'active-only', moods: ['active'] })];
    const result = findWhimMatches(all, answers);
    expect(result).toEqual({ kind: 'match', activities: all, fudgedMood: true });
  });

  it('returns no match when nothing fits even without mood', () => {
    const all = [activity({ setting: 'indoor' })];
    expect(findWhimMatches(all, answers)).toEqual({ kind: 'none' });
  });

  it('ignores unpublished activities', () => {
    expect(findWhimMatches([activity({ status: 'draft' })], answers)).toEqual({ kind: 'none' });
  });
});

describe('shuffled', () => {
  it('keeps every item exactly once', () => {
    const items = [1, 2, 3, 4, 5];
    expect([...shuffled(items)].sort()).toEqual(items);
  });
});
