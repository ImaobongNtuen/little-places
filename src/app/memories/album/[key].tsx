import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, BackButton, EmptyState, Fab, Screen, ScreenHeader } from '@/components/ui';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { groupIntoAlbums, sharingLabel } from '@/features/memories/albums';
import { useMemories } from '@/features/memories/MemoriesContext';
import { MemoryGrid } from '@/features/memories/MemoryGrid';
import { dateRange } from '@/features/plan/dates';
import { spacing } from '@/theme';

export default function AlbumScreen() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const { memories } = useMemories();
  const gate = useSignUpGate();
  const album = useMemo(
    () => groupIntoAlbums(memories).find((a) => a.key === key),
    [memories, key],
  );

  if (!album) {
    return (
      <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
        <EmptyState
          title="This album is empty now"
          body="Its memories may have been moved or deleted."
          actionLabel="Back to Memories"
          onAction={() => router.navigate('/memories')}
        />
      </Screen>
    );
  }

  return (
    <Screen
      withTabBar={false}
      header={<ScreenHeader left={<BackButton />} />}
      overlay={
        <Fab
          round
          aboveTabBar={false}
          label={`Add a memory to ${album.title}`}
          onPress={() =>
            gate(() => router.push({ pathname: '/memories/new', params: { album: album.key } }))
          }
        />
      }
    >
      <View style={styles.head}>
        <AppText variant="title" align="center">
          {album.title}
        </AppText>
        <AppText color="textSecondary" align="center">
          {dateRange(album.start, album.end)} · {sharingLabel[album.sharing]}
        </AppText>
      </View>
      <MemoryGrid memories={album.memories} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: spacing.xxs, paddingBottom: spacing.xs },
});
