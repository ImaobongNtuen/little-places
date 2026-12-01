import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  AppText,
  Chip,
  EmptyState,
  ProfileButton,
  Screen,
  ScreenHeader,
  SearchBar,
  Tappable,
} from '@/components/ui';
import { Plus } from '@/components/ui/icons';
import type { Category } from '@/data/seed/types';
import { buildFeed, type FeedPost } from '@/features/explore/feed';
import { useMemories } from '@/features/memories/MemoriesContext';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { colors, layout, radii, spacing } from '@/theme';

const FILTERS: { label: string; category?: Category; nearby?: boolean }[] = [
  { label: 'For you' },
  { label: 'Nearby', nearby: true },
  { label: 'Food', category: 'food' },
  { label: 'Move', category: 'move' },
  { label: 'Nights out', category: 'nights' },
  { label: 'Creative', category: 'creative' },
];

const GAP = 4;

export default function ExploreScreen() {
  const [filter, setFilter] = useState(FILTERS[0]!);
  const { memories } = useMemories();
  const { prefs } = usePrefs();
  const { width } = useWindowDimensions();
  const cell = (width - layout.screenPadding * 2 - GAP * 2) / 3;

  const feed = useMemo(() => buildFeed(memories), [memories]);
  const posts = filter.category ? feed.filter((p) => p.category === filter.category) : feed;

  return (
    <Screen header={<ScreenHeader title="Explore" right={<ProfileButton />} />}>
      <SearchBar placeholder="Search people and ideas" onPress={() => router.push('/search')} />

      <View style={styles.stories}>
        <Tappable
          onPress={() => router.push('/memories/new')}
          accessibilityLabel="Share a memory"
          style={styles.story}
        >
          <View style={[styles.storyRing, styles.shareRing]}>
            <Plus size={24} color={colors.primaryInk} strokeWidth={2} />
          </View>
          <AppText variant="meta">Share</AppText>
        </Tappable>
        <AppText variant="small" color="textSecondary" style={styles.storiesHint}>
          Follow people to see their latest little adventures here.
        </AppText>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chips}
      >
        {FILTERS.map((f) => (
          <Chip
            key={f.label}
            label={f.label}
            selected={filter.label === f.label}
            onPress={() => setFilter(f)}
          />
        ))}
      </ScrollView>

      {filter.nearby ? (
        prefs.area ? (
          <EmptyState
            title={`Nothing near ${prefs.area} yet`}
            body="As people share memories close to you, they’ll pop up here."
          />
        ) : (
          <EmptyState
            title="Where’s home base?"
            body="Pick your area to see what’s happening near you. No location tracking, ever."
            actionLabel="Choose my area"
            onAction={() => router.push('/settings')}
          />
        )
      ) : posts.length === 0 ? (
        <EmptyState
          title="Nothing here yet"
          body="Try another filter — or be the first to share."
        />
      ) : (
        <Grid posts={posts} cell={cell} />
      )}
    </Screen>
  );
}

/** Instagram-Explore-style grid: one 2×2 featured tile, then rows of three. */
function Grid({ posts, cell }: { posts: FeedPost[]; cell: number }) {
  const [featured, a, b, ...rest] = posts;
  const rows: FeedPost[][] = [];
  for (let i = 0; i < rest.length; i += 3) rows.push(rest.slice(i, i + 3));
  const big = cell * 2 + GAP;

  return (
    <View style={styles.grid}>
      {featured && (
        <View style={styles.row}>
          <Tile post={featured} w={big} h={big} featured />
          <View style={styles.col}>
            {a && <Tile post={a} w={cell} h={cell} />}
            {b && <Tile post={b} w={cell} h={cell} />}
          </View>
        </View>
      )}
      {rows.map((r) => (
        <View key={r[0]!.id} style={styles.row}>
          {r.map((p) => (
            <Tile key={p.id} post={p} w={cell} h={cell} />
          ))}
        </View>
      ))}
    </View>
  );
}

function Tile({
  post,
  w,
  h,
  featured = false,
}: {
  post: FeedPost;
  w: number;
  h: number;
  featured?: boolean;
}) {
  return (
    <Tappable
      onPress={() => router.push(`/post/${post.id}`)}
      accessibilityLabel={`${post.label}${post.kind === 'idea' ? ', idea from Little Places' : ', your post'}`}
      style={[styles.tile, { width: w, height: h }]}
    >
      {post.image ? (
        <Image
          source={post.image}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
        />
      ) : null}
      <View style={styles.tileShade} />
      {post.kind === 'idea' && (
        <View style={styles.ideaBadge}>
          <AppText variant="label" color="garnetDeep" style={styles.badgeText}>
            Idea
          </AppText>
        </View>
      )}
      <AppText
        variant={featured ? 'cardTitle' : 'label'}
        color="white"
        numberOfLines={2}
        style={styles.tileLabel}
      >
        {post.label}
      </AppText>
      {featured && (
        <AppText variant="meta" color="white" style={styles.tileHandle}>
          @{post.handle}
        </AppText>
      )}
    </Tappable>
  );
}

const styles = StyleSheet.create({
  stories: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  story: { alignItems: 'center', gap: 4 },
  storyRing: {
    width: 62,
    height: 62,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.primaryInk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareRing: { borderStyle: 'dashed', backgroundColor: colors.peach },
  storiesHint: { flex: 1 },
  chipScroll: { marginHorizontal: -layout.screenPadding },
  chips: { gap: spacing.xs, paddingHorizontal: layout.screenPadding },
  grid: { gap: GAP },
  row: { flexDirection: 'row', gap: GAP },
  col: { gap: GAP },
  tile: { borderRadius: radii.sm, overflow: 'hidden', backgroundColor: colors.peach },
  tileShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '55%',
    backgroundColor: 'rgba(30,10,14,0.28)',
  },
  ideaBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
  },
  badgeText: { fontSize: 12 },
  tileLabel: { position: 'absolute', left: 8, right: 8, bottom: 8 },
  tileHandle: { position: 'absolute', left: 8, top: 34 },
});
