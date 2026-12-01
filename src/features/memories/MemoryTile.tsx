import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText, LogoMark, Tappable } from '@/components/ui';
import { Globe, Lock, Star } from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import { friendlyDateTime } from '@/features/plan/dates';
import { colors, radii, spacing } from '@/theme';

import type { Memory } from './MemoriesContext';

export function memoryImage(m: Memory) {
  if (m.photoUri) return { uri: m.photoUri };
  const a = m.activityId ? getActivity(m.activityId) : undefined;
  return a ? seedImages[a.image] : null;
}

/** 2-column grid tile with a Public/Private badge and favourite star. */
export function MemoryTile({
  memory,
  width,
  onPress,
}: {
  memory: Memory;
  width: number;
  onPress: () => void;
}) {
  const img = memoryImage(memory);
  const isPublic = memory.visibility === 'public';
  return (
    <Tappable
      onPress={onPress}
      accessibilityLabel={`${memory.title}, ${isPublic ? 'public' : 'private'}`}
      style={{ width }}
    >
      <View style={[styles.photo, { height: width * 1.2 }]}>
        {img ? (
          <Image source={img} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <View style={styles.placeholder}>
            <LogoMark size={34} />
          </View>
        )}
        <View style={styles.badge}>
          {isPublic ? (
            <Globe size={12} color={colors.garnetDeep} strokeWidth={2} />
          ) : (
            <Lock size={12} color={colors.garnetDeep} strokeWidth={2} />
          )}
          <AppText variant="label" color="garnetDeep">
            {isPublic ? 'Public' : 'Private'}
          </AppText>
        </View>
        {memory.isFavourite && (
          <View style={styles.star}>
            <Star
              size={14}
              color={colors.sparkleGold}
              fill={colors.sparkleGold}
              strokeWidth={1.6}
            />
          </View>
        )}
      </View>
      <AppText variant="cardTitle" numberOfLines={1} style={styles.title}>
        {memory.title}
      </AppText>
      <AppText variant="meta" color="textSecondary">
        {friendlyDateTime(memory.completedAt)}
        {memory.felt ? ` · felt ${memory.felt.toLowerCase()}` : ''}
      </AppText>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  photo: { borderRadius: radii.card, overflow: 'hidden', backgroundColor: colors.peach },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
  },
  star: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: 26,
    height: 26,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { marginTop: spacing.xs },
});
