import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppText,
  BellButton,
  LogoMark,
  ProfileButton,
  SectionHeader,
  Tappable,
  useTabBarClearance,
} from '@/components/ui';
import { Layers, MapPin } from '@/components/ui/icons';
import { activities } from '@/data/seed/activities';
import { collections } from '@/data/seed/home';
import { ActivityCard } from '@/features/activities/ActivityCard';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { CollectionCard } from '@/features/home/PhotoTiles';
import { UpNextCard } from '@/features/home/UpNextCard';
import { AddToListSheet } from '@/features/lists/AddToListSheet';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { OutingsCalendar } from '@/features/outings/OutingsCalendar';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';

const featured = activities.filter((a) => a.status === 'published').slice(0, 8);

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const bottom = useTabBarClearance();
  const { width } = useWindowDimensions();
  const { prefs } = usePrefs();
  const gate = useSignUpGate();
  const [listFor, setListFor] = useState<string | null>(null);
  const collectionWidth = (width - layout.screenPadding * 2 - spacing.sm) / 2;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: bottom }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[colors.primarySoft, colors.bg]}
          style={[styles.top, { paddingTop: insets.top + spacing.sm }]}
        >
          <View style={styles.header}>
            <View style={styles.headerText}>
              <AppText style={styles.hello} accessibilityRole="header">
                {prefs.area ? `${prefs.area}? Say less.` : 'Lagos? Say less.'}
              </AppText>
              <AppText color="textSecondary">A little more life, outside the usual.</AppText>
            </View>
            <View style={styles.headerRight}>
              <BellButton />
              <ProfileButton />
            </View>
          </View>

          <Tappable
            onPress={() => router.push('/whim')}
            accessibilityLabel="Tell me the vibe and I’ll plan the outing"
            style={[styles.vibe, shadows.card]}
          >
            <View style={styles.vibeIcon}>
              <LogoMark size={22} tone="light" simple />
            </View>
            <AppText color="textSecondary" style={styles.flex}>
              Tell me the vibe, I’ll plan the outing
            </AppText>
          </Tappable>
        </LinearGradient>

        <View style={styles.padded}>
          <UpNextCard />
        </View>

        <View style={[styles.padded, styles.section]}>
          <OutingsCalendar />
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Things to do near you"
            icon={MapPin}
            onSeeAll={() => router.push('/activities')}
          />
          <FlatList
            data={featured}
            keyExtractor={(a) => a.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carousel}
            renderItem={({ item }) => (
              <ActivityCard
                activity={item}
                onPress={() => router.push(`/activity/${item.id}`)}
                onAddToList={() => gate(() => setListFor(item.id))}
              />
            )}
          />
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Curated lists"
            icon={Layers}
            onSeeAll={() => router.push('/collections')}
          />
          <View style={[styles.padded, styles.grid]}>
            {collections.slice(0, 6).map((c) => (
              <CollectionCard
                key={c.id}
                collection={c}
                width={collectionWidth}
                onPress={() => router.push(`/collections/${c.id}`)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      {listFor && <AddToListSheet activityId={listFor} visible onClose={() => setListFor(null)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  top: { paddingHorizontal: layout.screenPadding, paddingBottom: spacing.lg, gap: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  headerText: { flex: 1, gap: 4 },
  hello: {
    fontFamily: fonts.display.bold,
    fontSize: 30,
    lineHeight: 35,
    color: colors.text,
    letterSpacing: -0.5,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  vibe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 56,
    paddingLeft: 8,
    paddingRight: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
  },
  vibeIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
  padded: { paddingHorizontal: layout.screenPadding },
  section: { paddingTop: spacing.xl, gap: spacing.sm },
  carousel: { paddingHorizontal: layout.screenPadding, gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
