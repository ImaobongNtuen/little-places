import { monthLabel } from '@/features/plan/dates';

import type { Memory } from './MemoriesContext';

export type Album = {
  /** Stable key used in the album route. */
  key: string;
  title: string;
  /** Newest first. */
  memories: Memory[];
  start: string;
  end: string;
  /** Private / Shared / Some shared — shown instead of a count. */
  sharing: 'private' | 'shared' | 'mixed';
};

/**
 * Albums group themselves: memories from a plan share that plan's name; everything
 * else is grouped by month. Newest album first.
 */
export function groupIntoAlbums(memories: Memory[]): Album[] {
  const byKey = new Map<string, Memory[]>();
  for (const m of memories) {
    const title = m.album?.trim() || monthLabel(m.completedAt);
    byKey.set(title, [...(byKey.get(title) ?? []), m]);
  }

  return [...byKey.entries()]
    .map(([title, list]) => {
      const sorted = [...list].sort((a, b) => b.completedAt.localeCompare(a.completedAt));
      const publicCount = sorted.filter((m) => m.visibility === 'public').length;
      return {
        key: title,
        title,
        memories: sorted,
        start: sorted[sorted.length - 1]!.completedAt,
        end: sorted[0]!.completedAt,
        sharing: publicCount === 0 ? 'private' : publicCount === sorted.length ? 'shared' : 'mixed',
      } satisfies Album;
    })
    .sort((a, b) => b.end.localeCompare(a.end));
}

export const sharingLabel: Record<Album['sharing'], string> = {
  private: 'Private',
  shared: 'Shared',
  mixed: 'Some shared',
};
