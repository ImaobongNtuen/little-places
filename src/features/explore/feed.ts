import type { ImageSource } from 'expo-image';

import { getActivity } from '@/data/seed/activities';
import { ideaPosts, OFFICIAL_HANDLE } from '@/data/seed/ideas';
import { seedImages } from '@/data/seed/images';
import type { Category } from '@/data/seed/types';
import type { Memory } from '@/features/memories/MemoriesContext';

type Img = ImageSource | number;

export type FeedPost = {
  id: string;
  kind: 'idea' | 'mine';
  handle: string;
  label: string;
  caption: string;
  /** Cover image (first photo). */
  image: Img | null;
  /** Every photo in the post, cover first. */
  images: Img[];
  activityId: string | null;
  category: Category | null;
  /** People tagged in a memory. */
  people: string[];
};

/** An Explore post = a memory shared publicly. Idea posts fill the cold start. */
export function buildFeed(memories: Memory[]): FeedPost[] {
  const mine: FeedPost[] = memories
    .filter((m) => m.visibility === 'public')
    .map((m) => {
      const photos: Img[] = m.photoUris.map((uri) => ({ uri }));
      const fallback = m.activityId ? getActivity(m.activityId) : undefined;
      const images = photos.length
        ? photos
        : fallback
          ? [seedImages[fallback.image] as number]
          : [];
      return {
        id: m.id,
        kind: 'mine' as const,
        handle: 'you',
        label: m.title,
        caption: m.note || m.title,
        image: images[0] ?? null,
        images,
        activityId: m.activityId,
        category: fallback?.category ?? null,
        people: m.people,
      };
    });

  const ideas: FeedPost[] = ideaPosts.map((p) => {
    const image = seedImages[p.image] as number;
    return {
      id: p.id,
      kind: 'idea',
      handle: OFFICIAL_HANDLE,
      label: p.label,
      caption: p.caption,
      image,
      images: [image],
      activityId: p.activityId,
      category: getActivity(p.activityId)?.category ?? null,
      people: [],
    };
  });

  return [...mine, ...ideas];
}
