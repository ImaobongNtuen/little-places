import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { AppText, Tappable } from '@/components/ui';
import { seedImages } from '@/data/seed/images';
import type { Collection, PlaceCategory } from '@/data/seed/types';
import { colors, radii, shadows, spacing } from '@/theme';

/** "Explore somewhere" photo tile with a soft bottom shade behind the label. */
export function PlaceTile({ place, onPress }: { place: PlaceCategory; onPress?: () => void }) {
  return (
    <Tappable onPress={onPress} accessibilityLabel={place.label} style={styles.placeTile}>
      <Image source={seedImages[place.image]} style={StyleSheet.absoluteFill} contentFit="cover" />
      <LinearGradient
        colors={['rgba(30,10,14,0)', 'rgba(30,10,14,0.6)']}
        style={styles.placeShade}
      />
      <AppText variant="label" color="white" style={styles.placeLabel}>
        {place.label}
      </AppText>
    </Tappable>
  );
}

/** Curated collection card: photo on the right fading into a solid colour, Fraunces title. */
export function CollectionCard({
  collection,
  width,
  onPress,
}: {
  collection: Collection;
  width: number;
  onPress?: () => void;
}) {
  const solid = collection.tone === 'garnet' ? colors.garnetCard : colors.blush;
  const fadeFrom = collection.tone === 'garnet' ? 'rgba(142,58,68,' : 'rgba(235,206,194,';
  return (
    <Tappable
      onPress={onPress}
      accessibilityLabel={`${collection.name}, collection`}
      style={[styles.collection, shadows.card, { width, backgroundColor: solid }]}
    >
      <View style={styles.collectionPhoto}>
        <Image
          source={seedImages[collection.image]}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        <LinearGradient
          colors={[`${fadeFrom}1)`, `${fadeFrom}0.55)`, `${fadeFrom}0)`]}
          locations={[0, 0.45, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <AppText
        variant="collection"
        color={collection.tone === 'garnet' ? 'white' : 'garnetDeep'}
        style={styles.collectionTitle}
        numberOfLines={3}
      >
        {collection.name}
      </AppText>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  placeTile: {
    flex: 1,
    height: 104,
    borderRadius: radii.card,
    overflow: 'hidden',
    backgroundColor: colors.peach,
  },
  placeShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 56 },
  placeLabel: { position: 'absolute', left: spacing.xs, bottom: spacing.xs },
  collection: { height: 128, borderRadius: radii.card, overflow: 'hidden' },
  collectionPhoto: { position: 'absolute', top: 0, right: 0, bottom: 0, width: '62%' },
  collectionTitle: { position: 'absolute', left: 14, bottom: 14, width: '62%' },
});
