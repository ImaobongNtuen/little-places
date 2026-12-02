import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, Share, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppText,
  BackButton,
  Button,
  EmptyState,
  IconButton,
  PeopleStack,
  Screen,
  ScreenHeader,
  Sheet,
  Sparkle,
  Tappable,
  useToast,
} from '@/components/ui';
import {
  ArrowUpRight,
  ChevronLeft,
  Ellipsis,
  Flag,
  Heart,
  Lock,
  MapPin,
  Share2,
} from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { budgetLabels, timeLabels } from '@/data/seed/types';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { ReportSheet } from '@/features/explore/ReportSheet';
import { buildFeed } from '@/features/explore/feed';
import { useMemories } from '@/features/memories/MemoriesContext';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { AddToPlanSheet } from '@/features/plan/AddToPlanSheet';
import { usePlans } from '@/features/plan/PlansContext';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';

export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { memories, updateMemory } = useMemories();
  const { plans } = usePlans();
  const { prefs } = usePrefs();
  const feed = useMemo(() => buildFeed(memories), [memories]);
  const post = feed.find((p) => p.id === id);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const gate = useSignUpGate();
  const toast = useToast();

  const [photo, setPhoto] = useState(0);
  const [liked, setLiked] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);

  if (!post) {
    return (
      <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
        <EmptyState
          title="This post isn’t here any more"
          body="It may have been unshared or removed."
          actionLabel="Back to Explore"
          onAction={() => router.navigate('/explore')}
        />
      </Screen>
    );
  }

  const isMine = post.kind === 'mine';
  const activity = post.activityId ? getActivity(post.activityId) : undefined;
  // Thumbnails: the post's own photos, or (for single-photo posts) related ideas to hop to.
  const related = feed.filter((p) => p.id !== post.id && p.category === post.category).slice(0, 4);
  const thumbs =
    post.images.length > 1
      ? post.images.map((img, i) => ({
          key: String(i),
          img,
          onPress: () => setPhoto(i),
          active: i === photo,
        }))
      : [
          { key: post.id, img: post.images[0]!, onPress: () => setPhoto(0), active: true },
          ...related
            .filter((p) => p.image)
            .map((p) => ({
              key: p.id,
              img: p.image!,
              onPress: () => router.replace(`/post/${p.id}`),
              active: false,
            })),
        ];
  // Who's going: people on your upcoming plans that include this activity.
  const going = Array.from(
    new Set(
      plans
        .filter((p) => p.status === 'planned' && activity && p.activityIds.includes(activity.id))
        .flatMap((p) => p.people),
    ),
  );
  const tags = [
    ...(activity ? [timeLabels[activity.timeBucket], budgetLabels[activity.budget]] : []),
    ...(activity?.tags ?? []),
  ];

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ height: height * 0.52 }}>
          {post.images[photo] && (
            <Image
              source={post.images[photo]}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={200}
            />
          )}
        </View>

        <View style={styles.sheet}>
          {thumbs.length > 0 && (
            <View style={styles.thumbs}>
              {thumbs.map((t) => (
                <Tappable
                  key={t.key}
                  onPress={t.onPress}
                  accessibilityLabel={t.active ? 'Current photo' : 'Show this'}
                  style={[styles.thumb, t.active && styles.thumbActive]}
                >
                  <Image source={t.img} style={StyleSheet.absoluteFill} contentFit="cover" />
                </Tappable>
              ))}
            </View>
          )}

          {prefs.area && (
            <View style={styles.where}>
              <MapPin size={16} color={colors.textSecondary} strokeWidth={1.8} />
              <AppText color="textSecondary">{prefs.area}</AppText>
            </View>
          )}

          <AppText style={styles.title}>{post.label}</AppText>

          <View style={styles.byline}>
            <AppText variant="bodyStrong">@{post.handle}</AppText>
            {!isMine && (
              <View style={styles.ideaBadge}>
                <Sparkle size={10} color="sparkleGold" />
                <AppText variant="label" color="deep">
                  Idea from Little Places
                </AppText>
              </View>
            )}
          </View>

          {tags.length > 0 && (
            <View style={styles.tags}>
              {tags.map((t) => (
                <View key={t} style={styles.tag}>
                  <AppText variant="small">{t}</AppText>
                </View>
              ))}
            </View>
          )}

          <AppText variant="section" style={styles.heading}>
            About this
          </AppText>
          <AppText color="textSecondary" style={styles.body}>
            {post.caption}
            {activity && post.caption !== activity.description ? ` ${activity.description}` : ''}
          </AppText>
          {activity && (
            <Tappable
              onPress={() => router.push(`/activity/${activity.id}`)}
              accessibilityRole="link"
              accessibilityLabel="See how it works"
            >
              <AppText variant="link" color="primaryInk">
                See how it works →
              </AppText>
            </Tappable>
          )}

          {isMine && post.people.length > 0 && (
            <View style={styles.with}>
              <PeopleStack people={post.people} size={28} max={4} />
              <AppText color="textSecondary">With {post.people.join(', ')}</AppText>
            </View>
          )}

          {!isMine && (
            <Tappable
              onPress={() => setReportOpen(true)}
              accessibilityLabel="Report this post"
              style={styles.report}
            >
              <Flag size={14} color={colors.textSecondary} strokeWidth={1.8} />
              <AppText variant="meta" color="textSecondary">
                Report
              </AppText>
            </Tappable>
          )}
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
              Share.share({ message: `${post.label} — from Little Places` }).catch(() => {})
            }
          />
          {isMine ? (
            <IconButton
              icon={Ellipsis}
              appearance="float"
              accessibilityLabel="Post options"
              onPress={() => setOptionsOpen(true)}
            />
          ) : (
            <IconButton
              icon={Heart}
              appearance="float"
              active={liked}
              accessibilityLabel={liked ? 'Unlike' : 'Like'}
              onPress={() => gate(() => setLiked((l) => !l))}
            />
          )}
        </View>
      </View>

      {activity && (
        <View style={[styles.bar, shadows.float, { bottom: insets.bottom + spacing.xs }]}>
          <View style={styles.flex}>
            <AppText variant="label" color="textSecondary">
              {going.length ? 'Who’s going' : 'Make it a plan'}
            </AppText>
            {going.length ? (
              <PeopleStack people={going} size={30} max={3} />
            ) : (
              <AppText variant="small" color="textSecondary">
                Add friends when you plan it
              </AppText>
            )}
          </View>
          <Tappable
            onPress={() => gate(() => setPlanOpen(true))}
            accessibilityLabel="Add to my plans"
            style={styles.cta}
          >
            <AppText variant="button" color="white">
              Add to my plans
            </AppText>
            <View style={styles.ctaArrow}>
              <ArrowUpRight size={18} color={colors.primary} strokeWidth={2.4} />
            </View>
          </Tappable>
        </View>
      )}

      {activity && (
        <AddToPlanSheet
          activityId={activity.id}
          visible={planOpen}
          onClose={() => setPlanOpen(false)}
        />
      )}
      <ReportSheet
        visible={reportOpen}
        onClose={() => setReportOpen(false)}
        subject="post"
        handle={post.handle}
      />
      <Sheet
        visible={optionsOpen}
        onClose={() => setOptionsOpen(false)}
        accessibilityLabel="Post options"
      >
        <AppText variant="section">Stop sharing this memory?</AppText>
        <AppText color="textSecondary">
          It’ll be removed from Explore and go back to just you. You can share it again any time.
        </AppText>
        <Button
          label="Make it private"
          icon={Lock}
          fullWidth
          onPress={() => {
            updateMemory(post.id, { visibility: 'private' });
            setOptionsOpen(false);
            toast('It’s private again');
            router.back();
          }}
        />
        <Button
          label="Keep sharing"
          variant="outline"
          fullWidth
          onPress={() => setOptionsOpen(false)}
        />
      </Sheet>
    </View>
  );
}

const THUMB = 54;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1, gap: 4 },
  sheet: {
    marginTop: -36,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    backgroundColor: colors.bg,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  thumbs: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: -THUMB / 2 - 4,
    marginBottom: spacing.xs,
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: radii.pill,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.white,
    backgroundColor: colors.surface,
  },
  thumbActive: { width: THUMB + 18, height: THUMB + 18, borderColor: colors.accent },
  where: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontFamily: fonts.display.bold, fontSize: 30, lineHeight: 35, color: colors.text },
  byline: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' },
  ideaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
  },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderInput,
  },
  heading: { paddingTop: spacing.sm, fontFamily: fonts.display.bold },
  body: { fontSize: 15, lineHeight: 23 },
  with: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingTop: spacing.xs },
  report: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingTop: spacing.md,
  },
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
    left: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 28,
    backgroundColor: colors.surface,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 52,
    paddingLeft: spacing.lg,
    paddingRight: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  ctaArrow: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
