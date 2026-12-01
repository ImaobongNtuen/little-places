import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  AppText,
  EmptyState,
  ProfileButton,
  Screen,
  ScreenHeader,
  SearchBar,
  Sparkle,
  Tappable,
} from '@/components/ui';
import { buildFeed, type FeedPost } from '@/features/explore/feed';
import { useMemories } from '@/features/memories/MemoriesContext';
import { colors, layout, radii } from '@/theme';

const GAP = 3;

/** Instagram-Explore-style grid. Tiles carry only the @handle; ideas get a small sparkle mark. */
export default function ExploreScreen() {
  const { memories } = useMemories();
  const { width } = useWindowDimensions();
  const cell = (width - layout.screenPadding * 2 - GAP * 2) / 3;
  const feed = useMemo(() => buildFeed(memories), [memories]);

  return (
    <Screen header={<ScreenHeader title="Explore" right={<ProfileButton />} />}>
      <SearchBar placeholder="Search ideas and people" onPress={() => router.push('/search')} />
      {feed.length === 0 ? (
        <EmptyState title="Nothing here yet" body="Be the first to share a little adventure." />
      ) : (
        <Grid posts={feed} cell={cell} />
      )}
    </Screen>
  );
}

/** Rows of three, with a tall 2×2 feature tile every few rows (alternating sides). */
function Grid({ posts, cell }: { posts: FeedPost[]; cell: number }) {
  const blocks: FeedPost[][] = [];
  for (let i = 0; i < posts.length; i += 3) blocks.push(posts.slice(i, i + 3));
  const big = cell * 2 + GAP;

  return (
    <View style={styles.grid}>
      {blocks.map((block, b) => {
        const feature = b % 3 === 0 && block.length === 3;
        if (!feature) {
          return (
            <View key={b} style={styles.row}>
              {block.map((p) => (
                <Tile key={p.id} post={p} w={cell} h={cell * 1.25} />
              ))}
            </View>
          );
        }
        const [a, x, y] = block as [FeedPost, FeedPost, FeedPost];
        const left = b % 2 === 0;
        const bigTile = <Tile post={a} w={big} h={cell * 2.5 + GAP} />;
        const column = (
          <View style={styles.col}>
            <Tile post={x} w={cell} h={cell * 1.25} />
            <Tile post={y} w={cell} h={cell * 1.25} />
          </View>
        );
        return (
          <View key={b} style={styles.row}>
            {left ? bigTile : column}
            {left ? column : bigTile}
          </View>
        );
      })}
    </View>
  );
}

function Tile({ post, w, h }: { post: FeedPost; w: number; h: number }) {
  const idea = post.kind === 'idea';
  return (
    <Tappable
      onPress={() => router.push(`/post/${post.id}`)}
      accessibilityLabel={`${post.label}, by @${post.handle}${idea ? ', an idea from Little Places' : ''}`}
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
      <LinearGradient colors={['rgba(13,22,36,0)', 'rgba(13,22,36,0.55)']} style={styles.fade} />
      <View style={styles.handle}>
        <AppText variant="label" color="white" numberOfLines={1} style={styles.handleText}>
          @{post.handle}
        </AppText>
        {idea && <Sparkle size={10} color="sparkleGold" />}
      </View>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  grid: { gap: GAP, marginHorizontal: 0 },
  row: { flexDirection: 'row', gap: GAP },
  col: { gap: GAP },
  tile: { borderRadius: radii.sm, overflow: 'hidden', backgroundColor: colors.surface },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '40%' },
  handle: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  handleText: { flexShrink: 1 },
});
