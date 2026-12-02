import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppText,
  Button,
  Card,
  EmptyState,
  IconButton,
  Screen,
  ScreenHeader,
  BackButton,
} from '@/components/ui';
import {
  Bookmark,
  CalendarDays,
  Check,
  ChevronLeft,
  Clock,
  Lightbulb,
  Plus,
  Share2,
  Sun,
  Users,
  Wallet,
  type LucideIcon,
} from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import { budgetLabels, timeLabels, type Activity } from '@/data/seed/types';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { useMemories } from '@/features/memories/MemoriesContext';
import { AddToListSheet } from '@/features/lists/AddToListSheet';
import { useLists } from '@/features/lists/ListsContext';
import { useMyList } from '@/features/my-list/MyListContext';
import { AddToPlanSheet } from '@/features/plan/AddToPlanSheet';
import { colors, layout, radii, shadows, spacing } from '@/theme';

const settingLabels: Record<Activity['setting'], string> = {
  indoor: 'Indoors',
  outdoor: 'Outdoors',
  either: 'In or out',
};
const companyLabels: Record<Activity['company'], string> = {
  solo: 'Just you',
  duo: 'With one',
  group: 'With friends',
  any: 'Anyone',
};

export default function ActivityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const activity = id ? getActivity(id) : undefined;
  const insets = useSafeAreaInsets();
  const { isInList, isSaved, toggleSaved } = useMyList();
  const { lists } = useLists();
  const { memories } = useMemories();
  const gate = useSignUpGate();
  const [listOpen, setListOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  // Captured once per visit so render stays pure.
  const [weekAgo] = useState(() => Date.now() - 7 * 86_400_000);

  if (!activity) {
    return (
      <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
        <EmptyState
          title="We couldn’t find that one"
          body="It may have been removed. Plenty more where it came from, though."
          actionLabel="Back to Home"
          onAction={() => router.navigate('/')}
        />
      </Screen>
    );
  }

  const inList = isInList(activity.id) || lists.some((l) => l.activityIds.includes(activity.id));
  const saved = isSaved(activity.id);
  // Real count from completed memories this week; hidden when 0.
  const doneThisWeek = memories.filter(
    (m) => m.activityId === activity.id && Date.parse(m.completedAt) > weekAgo,
  ).length;

  const info: { icon: LucideIcon; label: string }[] = [
    { icon: Clock, label: timeLabels[activity.timeBucket] },
    { icon: Wallet, label: budgetLabels[activity.budget] },
    { icon: Sun, label: settingLabels[activity.setting] },
    { icon: Users, label: companyLabels[activity.company] },
  ];

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}
        showsVerticalScrollIndicator={false}
      >
        <Image source={seedImages[activity.image]} style={styles.hero} contentFit="cover" />
        <View style={styles.sheet}>
          <View style={styles.tags}>
            {activity.tags.map((t) => (
              <View key={t} style={styles.tag}>
                <AppText variant="meta" color="deep">
                  {t}
                </AppText>
              </View>
            ))}
          </View>
          <AppText variant="title" accessibilityRole="header">
            {activity.title}
          </AppText>
          <AppText color="textSecondary" style={styles.lead}>
            {activity.description}
          </AppText>
          {doneThisWeek > 0 && (
            <AppText variant="label" color="primaryInk">
              {doneThisWeek === 1
                ? 'You did this this week'
                : `You did this ${doneThisWeek} times this week`}
            </AppText>
          )}

          <View style={styles.info}>
            {info.map(({ icon: Icon, label }) => (
              <View key={label} style={styles.infoTile}>
                <Icon size={20} color={colors.primaryInk} strokeWidth={layout.iconStroke} />
                <AppText variant="meta" align="center">
                  {label}
                </AppText>
              </View>
            ))}
          </View>

          <AppText variant="section" style={styles.heading}>
            How to do it
          </AppText>
          <View style={styles.steps}>
            {activity.steps.map((s, i) => (
              <View key={s} style={styles.step}>
                <View style={styles.stepNum}>
                  <AppText variant="label" color="white">
                    {i + 1}
                  </AppText>
                </View>
                <AppText style={styles.stepText}>{s}</AppText>
              </View>
            ))}
          </View>

          <Card tone="highlight" style={styles.goodToKnow}>
            <View style={styles.gtkHead}>
              <Lightbulb size={18} color={colors.deep} strokeWidth={layout.iconStroke} />
              <AppText variant="cardTitle" color="deep">
                Good to know
              </AppText>
            </View>
            <AppText color="textSecondary">{activity.goodToKnow}</AppText>
          </Card>
        </View>
      </ScrollView>

      <View style={[styles.topButtons, { top: insets.top + spacing.xs }]}>
        <IconButton
          icon={ChevronLeft}
          appearance="float"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
        />
        <View style={styles.topRight}>
          <IconButton
            icon={Share2}
            appearance="float"
            accessibilityLabel="Share"
            onPress={() =>
              Share.share({ message: `${activity.title} — an idea from Little Places` }).catch(
                () => {},
              )
            }
          />
          <IconButton
            icon={Bookmark}
            appearance="float"
            active={saved}
            accessibilityLabel={saved ? 'Saved. Tap to unsave' : 'Save'}
            onPress={() => gate(() => toggleSaved(activity.id))}
          />
        </View>
      </View>

      <View style={[styles.bar, shadows.float, { paddingBottom: insets.bottom + spacing.sm }]}>
        <Button
          label={inList ? 'In a list' : 'Add to list'}
          icon={inList ? Check : Plus}
          variant="outline"
          style={styles.barBtn}
          onPress={() => gate(() => setListOpen(true))}
        />
        <Button
          label="Add to a plan"
          icon={CalendarDays}
          style={styles.barBtnWide}
          onPress={() => gate(() => setPlanOpen(true))}
        />
      </View>

      <AddToListSheet
        activityId={activity.id}
        visible={listOpen}
        onClose={() => setListOpen(false)}
      />
      <AddToPlanSheet
        activityId={activity.id}
        visible={planOpen}
        onClose={() => setPlanOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  hero: { width: '100%', height: 340, backgroundColor: colors.surface },
  sheet: {
    marginTop: -28,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors.bg,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  tags: { flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
  lead: { fontSize: 15, lineHeight: 22 },
  info: { flexDirection: 'row', gap: spacing.xs, paddingTop: spacing.xs },
  infoTile: {
    flex: 1,
    minHeight: 72,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 4,
  },
  heading: { paddingTop: spacing.md },
  steps: { gap: spacing.sm },
  step: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryInk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { flex: 1, paddingTop: 3 },
  goodToKnow: { gap: 6, marginTop: spacing.md },
  gtkHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  topButtons: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  topRight: { flexDirection: 'row', gap: spacing.xs },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  barBtn: { flex: 1 },
  barBtnWide: { flex: 1.4 },
});
