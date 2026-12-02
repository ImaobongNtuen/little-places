import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppText,
  BellButton,
  IconButton,
  LogoMark,
  SectionHeader,
  Tappable,
  useTabBarClearance,
} from '@/components/ui';
import { Check, Layers, MapPin, Plus } from '@/components/ui/icons';
import { activities } from '@/data/seed/activities';
import { collections } from '@/data/seed/home';
import { ActivityRow } from '@/features/activities/ActivityRow';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { CuratedCard } from '@/features/home/CuratedCard';
import { AddToListSheet } from '@/features/lists/AddToListSheet';
import { useLists } from '@/features/lists/ListsContext';
import { useMyList } from '@/features/my-list/MyListContext';
import { OutingsCalendar } from '@/features/outings/OutingsCalendar';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';

const thingsToDo = activities.filter((a) => a.status === 'published').slice(0, 6);

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const bottom = useTabBarClearance();
  const { width } = useWindowDimensions();
  const { isInList } = useMyList();
  const { lists } = useLists();
  const gate = useSignUpGate();
  const [listFor, setListFor] = useState<string | null>(null);
  const collectionWidth = Math.min(272, width * 0.74);
  const listed = (id: string) => isInList(id) || lists.some((l) => l.activityIds.includes(id));

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: bottom }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[colors.primarySoft, colors.bg]}
          style={[styles.top, { paddingTop: insets.top + spacing.xs }]}
        >
          <View style={styles.header}>
            <View style={styles.flex}>
              <AppText style={styles.hello} accessibilityRole="header" numberOfLines={1}>
                Where to next?
              </AppText>
              <AppText color="textSecondary" numberOfLines={1}>
                A little more life, outside the usual.
              </AppText>
            </View>
            <BellButton />
          </View>

          <Tappable
            onPress={() => router.push('/whim')}
            accessibilityLabel="Tell me the vibe and I’ll plan the outing"
            style={[styles.vibe, shadows.card]}
          >
            <View style={styles.vibeIcon}>
              <LogoMark size={20} tone="light" simple />
            </View>
            <AppText color="textSecondary" style={styles.flex}>
              Tell me the vibe, I’ll plan the outing
            </AppText>
          </Tappable>
        </LinearGradient>

        <View style={styles.padded}>
          <OutingsCalendar />
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Things to do"
            icon={MapPin}
            onSeeAll={() => router.push('/activities')}
          />
          <View style={styles.padded}>
            {thingsToDo.map((a) => (
              <ActivityRow
                key={a.id}
                activity={a}
                onPress={() => router.push(`/activity/${a.id}`)}
                trailing={
                  <IconButton
                    icon={listed(a.id) ? Check : Plus}
                    size={36}
                    active={listed(a.id)}
                    accessibilityLabel={
                      listed(a.id) ? 'In your lists. Change lists' : 'Add to a list'
                    }
                    onPress={() => gate(() => setListFor(a.id))}
                  />
                }
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Curated for you"
            icon={Layers}
            onSeeAll={() => router.push('/collections')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carousel}
            snapToInterval={collectionWidth + spacing.sm}
            snapToAlignment="start"
            decelerationRate="fast"
          >
            {collections.map((c) => (
              <CuratedCard
                key={c.id}
                collection={c}
                width={collectionWidth}
                saved={c.activityIds.filter(listed).length}
                onPress={() => router.push(`/collections/${c.id}`)}
              />
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {listFor && <AddToListSheet activityId={listFor} visible onClose={() => setListFor(null)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  top: { paddingHorizontal: layout.screenPadding, paddingBottom: spacing.md, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  hello: {
    fontFamily: fonts.display.bold,
    fontSize: 24,
    lineHeight: 30,
    color: colors.text,
    letterSpacing: -0.4,
  },
  vibe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 50,
    paddingLeft: 6,
    paddingRight: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
  },
  vibeIcon: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
  padded: { paddingHorizontal: layout.screenPadding },
  section: { paddingTop: spacing.xl, gap: spacing.xs },
  carousel: { paddingHorizontal: layout.screenPadding, gap: spacing.sm, paddingBottom: 8 },
});
