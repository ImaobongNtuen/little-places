import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Tappable } from '@/components/ui';
import { seedImages } from '@/data/seed/images';
import { budgetLabels, timeLabels, type Activity } from '@/data/seed/types';
import { colors, radii, spacing } from '@/theme';

type Props = {
  activity: Activity;
  onPress?: () => void;
  /** Right-hand slot: a tick circle, checkbox, chevron… */
  trailing?: ReactNode;
};

/** List row: photo thumb, title, time · budget. */
export function ActivityRow({ activity, onPress, trailing }: Props) {
  return (
    <View style={styles.row}>
      <Tappable
        onPress={onPress}
        accessibilityRole="link"
        accessibilityLabel={activity.title}
        style={styles.main}
      >
        <Image source={seedImages[activity.image]} style={styles.thumb} contentFit="cover" />
        <View style={styles.text}>
          <AppText variant="cardTitle" numberOfLines={2}>
            {activity.title}
          </AppText>
          <AppText variant="meta" color="textSecondary">
            {timeLabels[activity.timeBucket]} · {budgetLabels[activity.budget]}
          </AppText>
        </View>
      </Tappable>
      {trailing}
    </View>
  );
}

export function TickCircle({
  checked,
  onPress,
  label,
}: {
  checked: boolean;
  onPress: () => void;
  label: string;
}) {
  return (
    <Tappable
      onPress={onPress}
      visualSize={30}
      haptic
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={[styles.tick, checked && styles.tickOn]}
    >
      {checked && <View style={styles.tickDot} />}
    </Tappable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  thumb: { width: 56, height: 56, borderRadius: radii.sm, backgroundColor: colors.surface },
  text: { flex: 1, gap: 2 },
  tick: {
    width: 30,
    height: 30,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.borderInput,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickOn: { backgroundColor: colors.primaryInk, borderColor: colors.primaryInk },
  tickDot: { width: 10, height: 10, borderRadius: radii.pill, backgroundColor: colors.white },
});
