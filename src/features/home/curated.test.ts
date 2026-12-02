import { describe, expect, it } from '@jest/globals';

import { budgetSummary, timeSummary } from './curated';

describe('budgetSummary', () => {
  it('says Free when everything is free', () => {
    expect(budgetSummary([{ budget: 'free' }, { budget: 'free' }])).toBe('Free');
  });
  it('says Mostly free when at least half are free', () => {
    expect(budgetSummary([{ budget: 'free' }, { budget: 'moderate' }])).toBe('Mostly free');
  });
  it('caps at the priciest idea otherwise', () => {
    expect(budgetSummary([{ budget: 'low' }, { budget: 'low' }, { budget: 'free' }])).toBe(
      'Low cost',
    );
    expect(budgetSummary([{ budget: 'low' }, { budget: 'moderate' }])).toBe('Up to moderate');
  });
  it('has nothing to say about an empty list', () => {
    expect(budgetSummary([])).toBeNull();
  });
});

describe('timeSummary', () => {
  it('gives the spread of time', () => {
    expect(timeSummary([{ timeBucket: '1to2h' }, { timeBucket: '2to3h' }])).toBe('1–3 hrs');
    expect(timeSummary([{ timeBucket: 'under1h' }])).toBe('Under 1 hr');
    expect(timeSummary([{ timeBucket: 'under1h' }, { timeBucket: '1to2h' }])).toBe('Under 2 hrs');
    expect(timeSummary([{ timeBucket: 'under1h' }, { timeBucket: 'halfDay' }])).toBe(
      'Up to half a day',
    );
  });
});
