import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { Chip, EmptyState } from '@/components/ui';
import { layout, spacing } from '@/theme';

import type { Memory } from './MemoriesContext';
import { MemoryTile } from './MemoryTile';

const FILTERS = ['All', 'Public', 'Private', 'Favourites'] as const;
type Filter = (typeof FILTERS)[number];

const filterFns: Record<Filter, (m: Memory) => boolean> = {
  All: () => true,
  Public: (m) => m.visibility === 'public',
  Private: (m) => m.visibility === 'private',
  Favourites: (m) => m.isFavourite,
};

const emptyCopy: Record<Exclude<Filter, 'All'>, { title: string; body: string }> = {
  Public: {
    title: 'Nothing shared from here',
    body: 'Open a memory and flip “Share to Explore” if you’d like others to see it.',
  },
  Private: { title: 'Nothing private here', body: 'Everything in this album is shared.' },
  Favourites: { title: 'No favourites yet', body: 'Tap the star on a memory you love.' },
};

/** 2-column memory grid with optional All / Public / Private / Favourites chips. */
export function MemoryGrid({
  memories,
  filters = true,
}: {
  memories: Memory[];
  filters?: boolean;
}) {
  const [filter, setFilter] = useState<Filter>('All');
  const { width } = useWindowDimensions();
  const tileWidth = (width - layout.screenPadding * 2 - spacing.sm) / 2;
  const shown = memories.filter(filterFns[filter]);

  return (
    <View style={styles.wrap}>
      {filters && (
        <View style={styles.chips}>
          {FILTERS.map((f) => (
            <Chip key={f} label={f} selected={filter === f} onPress={() => setFilter(f)} />
          ))}
        </View>
      )}
      {shown.length === 0 && filter !== 'All' ? (
        <EmptyState {...emptyCopy[filter]} />
      ) : (
        <View style={styles.grid}>
          {shown.map((m) => (
            <MemoryTile
              key={m.id}
              memory={m}
              width={tileWidth}
              onPress={() => router.push(`/memories/${m.id}`)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, rowGap: spacing.lg },
});
