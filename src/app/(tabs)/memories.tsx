import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  AppText,
  Card,
  Chip,
  EmptyState,
  Fab,
  IconButton,
  Screen,
  ScreenHeader,
  Tappable,
  TextField,
} from '@/components/ui';
import { Camera, NotebookPen, Search, X } from '@/components/ui/icons';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { useMemories, type Memory } from '@/features/memories/MemoriesContext';
import { MemoryTile, memoryImage } from '@/features/memories/MemoryTile';
import { friendlyDateTime } from '@/features/plan/dates';
import { layout, radii, spacing } from '@/theme';

const FILTERS = ['All', 'Public', 'Private', 'Favourites'] as const;
type Filter = (typeof FILTERS)[number];

const filterFns: Record<Filter, (m: Memory) => boolean> = {
  All: () => true,
  Public: (m) => m.visibility === 'public',
  Private: (m) => m.visibility === 'private',
  Favourites: (m) => m.isFavourite,
};

const emptyCopy: Record<Filter, { title: string; body: string }> = {
  All: {
    title: 'Your first little adventure is out there',
    body: 'When you do something fun, log it here. It stays private unless you choose to share.',
  },
  Public: {
    title: 'Nothing shared yet',
    body: 'Open a memory and flip “Share to Explore” if you’d like others to see it.',
  },
  Private: { title: 'No private memories', body: 'Everything you’ve logged is currently shared.' },
  Favourites: {
    title: 'No favourites yet',
    body: 'Tap the star on a memory you love and it’ll show up here.',
  },
};

export default function MemoriesScreen() {
  const [filter, setFilter] = useState<Filter>('All');
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const { memories } = useMemories();
  const gate = useSignUpGate();
  const { width } = useWindowDimensions();
  const tileWidth = (width - layout.screenPadding * 2 - spacing.sm) / 2;

  const shown = memories
    .filter(filterFns[filter])
    .filter((m) => !q || [m.title, m.note, m.felt ?? ''].some((t) => t.toLowerCase().includes(q)));
  // "A little look back": one older memory, no counters.
  const lookBack = useMemo(
    () => (memories.length > 1 ? memories[memories.length - 1] : undefined),
    [memories],
  );

  return (
    <Screen
      header={
        <ScreenHeader
          title="Memories"
          right={
            <View style={styles.headerIcons}>
              <IconButton
                icon={NotebookPen}
                accessibilityLabel="Journal (private notes)"
                onPress={() => router.push('/journal')}
              />
              <IconButton
                icon={searching ? X : Search}
                accessibilityLabel={searching ? 'Close search' : 'Search memories'}
                active={searching}
                onPress={() => {
                  setSearching((s) => !s);
                  setQuery('');
                }}
              />
            </View>
          }
        />
      }
      overlay={
        <Fab
          label="Log a memory"
          icon={Camera}
          onPress={() => gate(() => router.push('/memories/new'))}
        />
      }
    >
      {lookBack && filter === 'All' && (
        <Tappable
          onPress={() => router.push(`/memories/${lookBack.id}`)}
          accessibilityLabel={`A little look back: ${lookBack.title}`}
        >
          <Card tone="lilac" style={styles.lookBack}>
            {memoryImage(lookBack) && (
              <Image
                source={memoryImage(lookBack)!}
                style={styles.lookBackImg}
                contentFit="cover"
              />
            )}
            <View style={styles.flex}>
              <AppText variant="label" color="garnet">
                A little look back
              </AppText>
              <AppText variant="cardTitle" color="garnetDeep" numberOfLines={2}>
                {lookBack.title}
              </AppText>
              <AppText variant="meta" color="textSecondary">
                {friendlyDateTime(lookBack.completedAt)}
              </AppText>
            </View>
          </Card>
        </Tappable>
      )}

      {searching && (
        <TextField
          placeholder="Search your memories"
          value={query}
          onChangeText={setQuery}
          autoFocus
          returnKeyType="search"
          accessibilityLabel="Search your memories"
        />
      )}

      <View style={styles.chips}>
        {FILTERS.map((f) => (
          <Chip key={f} label={f} selected={filter === f} onPress={() => setFilter(f)} />
        ))}
      </View>

      {shown.length === 0 ? (
        <EmptyState
          {...(q
            ? {
                title: `Nothing matches “${query.trim()}”`,
                body: 'Try a different word, or clear the search.',
              }
            : emptyCopy[filter])}
          actionLabel={filter === 'All' && !q ? 'Log a memory' : undefined}
          onAction={
            filter === 'All' && !q ? () => gate(() => router.push('/memories/new')) : undefined
          }
        />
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerIcons: { flexDirection: 'row', gap: spacing.xs },
  lookBack: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  lookBackImg: { width: 64, height: 64, borderRadius: radii.sm },
  flex: { flex: 1, gap: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, rowGap: spacing.lg },
});
