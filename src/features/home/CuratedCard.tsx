import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText, Sparkle, Tappable } from '@/components/ui';
import { ArrowRight } from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import type { Collection } from '@/data/seed/types';
import { colors, fonts, radii, shadows, spacing } from '@/theme';

import { budgetSummary, timeSummary } from './curated';

export const CURATED_PHOTO = 170;
const THUMB = 30;

/**
 * Editorial "playlist" card for a curated list: big photo with a Curated label, serif title,
 * a one-line summary built from the ideas inside (count · cost · time), a peek at those ideas,
 * and how many you've already saved. One navy arrow is the only call to action.
 */
export function CuratedCard({
  collection,
  width,
  saved,
  onPress,
}: {
  collection: Collection;
  width: number;
  /** How many of its ideas are already in your lists. */
  saved: number;
  onPress: () => void;
}) {
  const items = collection.activityIds.map(getActivity).filter((a) => a !== undefined);
  const total = items.length;
  const summary = [
    `${total} ${total === 1 ? 'idea' : 'ideas'}`,
    budgetSummary(items),
    timeSummary(items),
  ]
    .filter(Boolean)
    .join(' · ');
  const peek = items.slice(0, 3);
  const extra = total - peek.length;
  const progress = total ? Math.min(saved / total, 1) : 0;

  return (
    <Tappable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={`${collection.name}. Curated list. ${summary}.${
        saved ? ` You've saved ${saved} of ${total}.` : ''
      }`}
      style={[styles.card, shadows.card, { width }]}
    >
      <View style={styles.photo}>
        <Image
          source={seedImages[collection.image]}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
        />
        <View style={styles.badge}>
          <Sparkle size={11} color="sparkleGold" />
          <AppText variant="label" color="deep">
            Curated
          </AppText>
        </View>
      </View>

      <View style={styles.body}>
        <AppText style={styles.title} numberOfLines={2}>
          {collection.name}
        </AppText>
        <AppText variant="meta" color="textSecondary" numberOfLines={1}>
          {summary}
        </AppText>

        <View style={styles.footer}>
          <View style={styles.peek} accessible={false}>
            {peek.map((a, i) => (
              <Image
                key={a.id}
                source={seedImages[a.image]}
                style={[styles.thumb, i > 0 && styles.overlap]}
                contentFit="cover"
              />
            ))}
            {extra > 0 && (
              <View style={[styles.thumb, styles.overlap, styles.more]}>
                <AppText variant="label" color="deep">
                  +{extra}
                </AppText>
              </View>
            )}
          </View>
          <View style={styles.go}>
            <ArrowRight size={18} color={colors.white} strokeWidth={2.4} />
          </View>
        </View>

        <View style={styles.progressRow} accessible={false}>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${progress * 100}%` }]} />
          </View>
          <AppText variant="meta" color="textSecondary">
            {saved ? `${saved} of ${total} saved` : 'Nothing saved yet'}
          </AppText>
        </View>
      </View>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  photo: { height: CURATED_PHOTO, backgroundColor: colors.surface },
  badge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
  },
  body: { padding: spacing.md, paddingTop: spacing.sm, gap: 4 },
  title: {
    fontFamily: fonts.display.bold,
    fontSize: 19,
    lineHeight: 24,
    color: colors.text,
    minHeight: 48,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  peek: { flexDirection: 'row', alignItems: 'center' },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.white,
    backgroundColor: colors.surface,
  },
  overlap: { marginLeft: -10 },
  more: { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  go: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  track: {
    flex: 1,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  fill: { height: 4, borderRadius: radii.pill, backgroundColor: colors.accent },
});
