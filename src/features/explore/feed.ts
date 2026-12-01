import type { ImageSource } from 'expo-image';

import { getActivity } from '@/data/seed/activities';
import { ideaPosts, OFFICIAL_HANDLE } from '@/data/seed/ideas';
import { seedImages } from '@/data/seed/images';
import type { Category } from '@/data/seed/types';
import type { Memory } from '@/features/memories/MemoriesContext';

export type FeedPost = {
  id: string;
  kind: 'idea' | 'mine';
  handle: string;
  label: string;
  caption: string;
  image: ImageSource | number | null;
  activityId: string | null;
  category: Category | null;
};

/** An Explore post = a memory shared publicly. Idea posts fill the cold start. */
export function buildFeed(memories: Memory[]): FeedPost[] {
  const mine: FeedPost[] = memories
    .filter((m) => m.visibility === 'public')
    .map((m) => ({
      id: m.id,
      kind: 'mine',
      handle: 'you',
      label: m.title,
      caption: m.note || m.title,
      image: m.photoUri
        ? { uri: m.photoUri }
        : m.activityId
          ? (seedImages[getActivity(m.activityId)?.image ?? 'garden'] as number)
          : null,
      activityId: m.activityId,
      category: m.activityId ? (getActivity(m.activityId)?.category ?? null) : null,
    }));

  const ideas: FeedPost[] = ideaPosts.map((p) => ({
    id: p.id,
    kind: 'idea',
    handle: OFFICIAL_HANDLE,
    label: p.label,
    caption: p.caption,
    image: seedImages[p.image] as number,
    activityId: p.activityId,
    category: getActivity(p.activityId)?.category ?? null,
  }));

  return [...mine, ...ideas];
}
