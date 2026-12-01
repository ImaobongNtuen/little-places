import { StyleSheet } from 'react-native';

import { colors, layout, radii, shadows, spacing } from '@/theme';

import { AppText } from './AppText';
import type { LucideIcon } from './icons';
import { Tappable } from './Tappable';

type Props = {
  label: string;
  icon: LucideIcon;
  onPress?: () => void;
};

/** Peach quick-action tile (On a Whim, Nearby, Collections, Plan). */
export function Tile({ label, icon: Icon, onPress }: Props) {
  return (
    <Tappable
      onPress={onPress}
      haptic
      accessibilityLabel={label}
      style={[styles.tile, shadows.tile]}
    >
      <Icon size={26} color={colors.primaryInk} strokeWidth={layout.iconStroke} />
      <AppText variant="label" numberOfLines={1}>
        {label}
      </AppText>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    height: 86,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xxs,
  },
});
