import type { SeedImageKey } from './images';

// Shapes mirror the planned Supabase tables so swapping to the database is a data-source change.

export type TimeBucket = 'under1h' | '1to2h' | '2to3h' | 'halfDay';
export type Budget = 'free' | 'low' | 'moderate';
export type Setting = 'indoor' | 'outdoor' | 'either';
export type Company = 'solo' | 'duo' | 'group' | 'any';
export type Mood = 'chill' | 'social' | 'adventurous' | 'creative' | 'romantic' | 'active';
export type Category = 'food' | 'move' | 'nights' | 'creative' | 'outdoors' | 'culture' | 'kind';

export type Activity = {
  id: string;
  title: string;
  description: string;
  category: Category;
  tags: string[];
  moods: Mood[];
  timeBucket: TimeBucket;
  budget: Budget;
  setting: Setting;
  company: Company;
  steps: string[];
  goodToKnow: string;
  image: SeedImageKey;
  status: 'draft' | 'published';
};

export type Challenge = {
  id: string;
  title: string;
  subtitle: string;
  image: SeedImageKey;
};

export type Collection = {
  id: string;
  name: string;
  tone: 'garnet' | 'blush';
  image: SeedImageKey;
  activityIds: string[];
};

export type PlaceCategory = {
  id: string;
  label: string;
  image: SeedImageKey;
};

export const timeLabels: Record<TimeBucket, string> = {
  under1h: 'Under 1 hr',
  '1to2h': '1–2 hrs',
  '2to3h': '2–3 hrs',
  halfDay: 'Half a day',
};

// Words only — never naira amounts (we don't invent prices).
export const budgetLabels: Record<Budget, string> = {
  free: 'Free',
  low: 'Low cost',
  moderate: 'Moderate',
};
