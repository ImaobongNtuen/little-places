import { describe, expect, it } from '@jest/globals';

import { groupIntoAlbums } from './albums';
import type { Memory } from './MemoriesContext';

function memory(overrides: Partial<Memory>): Memory {
  return {
    id: Math.random().toString(36),
    title: 'M',
    note: '',
    felt: null,
    isFavourite: false,
    visibility: 'private',
    photoUris: [],
    people: [],
    activityId: null,
    album: null,
    completedAt: '2026-12-05T10:00:00.000Z',
    ...overrides,
  };
}

describe('groupIntoAlbums', () => {
  it('groups plan memories under the plan name and the rest by month', () => {
    const albums = groupIntoAlbums([
      memory({ album: 'Slow Saturday' }),
      memory({ album: 'Slow Saturday' }),
      memory({ completedAt: '2026-11-20T10:00:00.000Z' }),
    ]);
    expect(albums.map((a) => a.title)).toEqual(['Slow Saturday', 'November 2026']);
    expect(albums[0]!.memories).toHaveLength(2);
  });

  it('puts the most recent album first', () => {
    const albums = groupIntoAlbums([
      memory({ album: 'Old', completedAt: '2026-01-01T10:00:00.000Z' }),
      memory({ album: 'New', completedAt: '2026-12-01T10:00:00.000Z' }),
    ]);
    expect(albums.map((a) => a.title)).toEqual(['New', 'Old']);
  });

  it('reports sharing without counting', () => {
    const [mixed] = groupIntoAlbums([
      memory({ album: 'A', visibility: 'public' }),
      memory({ album: 'A' }),
    ]);
    expect(mixed!.sharing).toBe('mixed');
    const [shared] = groupIntoAlbums([memory({ album: 'B', visibility: 'public' })]);
    expect(shared!.sharing).toBe('shared');
  });

  it('returns nothing for no memories', () => {
    expect(groupIntoAlbums([])).toEqual([]);
  });
});
