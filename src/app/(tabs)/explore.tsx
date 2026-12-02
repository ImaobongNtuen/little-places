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
import { Copy } from '@/components/ui/icons';
import { buildFeed, type FeedPost } from '@/features/explore/feed';
import { useMemories } from '@/features/memories/MemoriesContext';
import { colors, layout } from '@/theme';

const GAP = 2;

/**
 * Instagram-Explore-style grid: equal squares, three across, edge to edge. Tiles carry only the
 * @handle; posts with more than one photo get a stacked-squares mark, ideas a small sparkle.
 */
export default function ExploreScreen() {
  const { memories } = useMemories();
  const { width } = useWindowDimensions();
  const cell = (width - GAP * 2) / 3;
  const feed = useMemo(() => buildFeed(memories), [memories]);

  return (
    <Screen header={<ScreenHeader title="Explore" right={<ProfileButton />} />}>
      <SearchBar placeholder="Search ideas and people" onPress={() => router.push('/search')} />
      {feed.length === 0 ? (
        <EmptyState title="Nothing here yet" body="Be the first to share a little adventure." />
      ) : (
        <View style={styles.grid}>
          {feed.map((p) => (
            <Tile key={p.id} post={p} size={cell} />
          ))}
        </View>
      )}
    </Screen>
  );
}

function Tile({ post, size }: { post: FeedPost; size: number }) {
  const idea = post.kind === 'idea';
  const multiple = post.images.length > 1;
  return (
    <Tappable
      onPress={() => router.push(`/post/${post.id}`)}
      accessibilityLabel={`${post.label}, by @${post.handle}${multiple ? `, ${post.images.length} photos` : ''}${idea ? ', an idea from Little Places' : ''}`}
      style={[styles.tile, { width: size, height: size }]}
    >
      {post.image ? (
        <Image
          source={post.image}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
        />
      ) : null}
      {multiple && (
        <View style={styles.multi}>
          <Copy size={18} color={colors.white} strokeWidth={2.2} />
        </View>
      )}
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
  // Bleed past the screen padding so the grid runs edge to edge.
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
    marginHorizontal: -layout.screenPadding,
  },
  tile: { overflow: 'hidden', backgroundColor: colors.surface },
  multi: { position: 'absolute', top: 8, right: 8 },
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
