import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, BackButton, EmptyState, Screen, ScreenHeader } from '@/components/ui';
import { getActivity } from '@/data/seed/activities';
import { collections } from '@/data/seed/home';
import { seedImages } from '@/data/seed/images';
import { ActivityRow } from '@/features/activities/ActivityRow';
import { radii } from '@/theme';

export default function CollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const collection = collections.find((c) => c.id === id);

  if (!collection) {
    return (
      <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
        <EmptyState
          title="That collection’s gone walkabout"
          body="Have a look at the others instead."
          actionLabel="All collections"
          onAction={() => router.replace('/collections')}
        />
      </Screen>
    );
  }

  const items = collection.activityIds.map(getActivity).filter((a) => a !== undefined);

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
      <Image source={seedImages[collection.image]} style={styles.cover} contentFit="cover" />
      <View>
        <AppText variant="title">{collection.name}</AppText>
        <AppText color="textSecondary">A little set of ideas, picked by Little Places.</AppText>
      </View>
      <View>
        {items.map((a) => (
          <ActivityRow key={a.id} activity={a} onPress={() => router.push(`/activity/${a.id}`)} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cover: { width: '100%', height: 180, borderRadius: radii.card },
});
