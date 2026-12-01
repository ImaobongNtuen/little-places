import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { BackButton, Screen, ScreenHeader } from '@/components/ui';
import { collections } from '@/data/seed/home';
import { CollectionCard } from '@/features/home/PhotoTiles';
import { layout, spacing } from '@/theme';

export default function CollectionsScreen() {
  const { width } = useWindowDimensions();
  const cardWidth = (width - layout.screenPadding * 2 - spacing.sm) / 2;

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="Collections" />}>
      <View style={styles.grid}>
        {collections.map((c) => (
          <CollectionCard
            key={c.id}
            collection={c}
            width={cardWidth}
            onPress={() => router.push(`/collections/${c.id}`)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
