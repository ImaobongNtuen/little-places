import { router } from 'expo-router';
import { FlatList, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  AppText,
  BellButton,
  Logo,
  ProfileButton,
  Screen,
  ScreenHeader,
  SearchBar,
  SectionHeader,
  Tile,
  TitleSparkles,
} from '@/components/ui';
import { Calendar, Compass, Dice5, Layers, MapPin } from '@/components/ui/icons';
import { activities } from '@/data/seed/activities';
import { collections, placeCategories } from '@/data/seed/home';
import { ActivityCard } from '@/features/activities/ActivityCard';
import { ChallengeCarousel } from '@/features/home/ChallengeCarousel';
import { CollectionCard, PlaceTile } from '@/features/home/PhotoTiles';
import { layout, spacing } from '@/theme';

const featured = activities.filter((a) => a.status === 'published').slice(0, 8);

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const collectionWidth = (width - layout.screenPadding * 2 - spacing.sm + 2) / 2;

  return (
    <Screen
      padded={false}
      header={
        <ScreenHeader
          left={<Logo />}
          right={
            <View style={styles.headerRight}>
              <BellButton />
              <ProfileButton />
            </View>
          }
        />
      }
    >
      <View style={styles.intro}>
        <View style={styles.titleRow}>
          <AppText variant="title" accessibilityRole="header" style={styles.title}>
            So, what shall we do?
          </AppText>
          <TitleSparkles />
        </View>
        <AppText color="textSecondary">A little inspiration for your next adventure.</AppText>
      </View>

      <View style={[styles.padded, styles.search]}>
        <SearchBar onPress={() => router.push('/search')} />
      </View>

      <View style={[styles.padded, styles.tiles]}>
        <Tile label="Nearby" icon={MapPin} onPress={() => router.navigate('/explore')} />
        <Tile label="On a Whim" icon={Dice5} onPress={() => router.push('/whim')} />
        <Tile label="Collections" icon={Layers} onPress={() => router.push('/collections')} />
        <Tile label="Plan" icon={Calendar} onPress={() => router.navigate('/plan')} />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Things to do" onSeeAll={() => router.push('/activities')} />
        <FlatList
          data={featured}
          keyExtractor={(a) => a.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
          renderItem={({ item }) => (
            <ActivityCard activity={item} onPress={() => router.push(`/activity/${item.id}`)} />
          )}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Little challenges" onSeeAll={() => router.push('/challenges')} />
        <ChallengeCarousel />
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Explore somewhere"
          icon={Compass}
          onSeeAll={() => router.push('/places/gardens')}
        />
        <View style={[styles.padded, styles.placeRow]}>
          {placeCategories.map((p) => (
            <PlaceTile key={p.id} place={p} onPress={() => router.push(`/places/${p.id}`)} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Curated collections"
          icon={Layers}
          onSeeAll={() => router.push('/collections')}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
        >
          {collections.map((c) => (
            <CollectionCard
              key={c.id}
              collection={c}
              width={collectionWidth}
              onPress={() => router.push(`/collections/${c.id}`)}
            />
          ))}
        </ScrollView>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  padded: { paddingHorizontal: layout.screenPadding },
  intro: { paddingHorizontal: layout.screenPadding, paddingTop: spacing.sm, gap: 6 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  title: { flexShrink: 1 },
  search: { paddingTop: spacing.md },
  tiles: { flexDirection: 'row', gap: spacing.xs + 2, paddingTop: spacing.lg - 2 },
  section: { paddingTop: spacing.xl + 2, gap: spacing.sm },
  carousel: { paddingHorizontal: layout.screenPadding, gap: spacing.sm, paddingBottom: 4 },
  placeRow: { flexDirection: 'row', gap: spacing.xs + 2 },
});
