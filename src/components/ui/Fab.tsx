import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, radii, shadows, spacing } from '@/theme';

import { Button } from './Button';
import { Plus, type LucideIcon } from './icons';
import { Tappable } from './Tappable';

type Props = {
  label: string;
  onPress?: () => void;
  icon?: LucideIcon;
  accessibilityHint?: string;
  /** Round icon-only button; the label is still read out by screen readers. */
  round?: boolean;
  /** Set false on pushed screens (no tab bar below, so it clears the home indicator). */
  aboveTabBar?: boolean;
};

/** Navy floating action button, bottom-right above the docked tab bar. */
export function Fab({
  label,
  onPress,
  icon: Icon = Plus,
  accessibilityHint,
  round = false,
  aboveTabBar = true,
}: Props) {
  const insets = useSafeAreaInsets();
  const bottom = aboveTabBar ? spacing.lg : insets.bottom + spacing.sm;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom }]}>
      {round ? (
        <Tappable
          onPress={onPress}
          haptic
          accessibilityLabel={label}
          accessibilityHint={accessibilityHint}
          style={[styles.round, shadows.float]}
        >
          <Icon size={26} color={colors.white} strokeWidth={2.2} />
        </Tappable>
      ) : (
        <Button
          label={label}
          icon={Icon}
          onPress={onPress}
          accessibilityHint={accessibilityHint}
          style={shadows.float}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', right: layout.screenPadding },
  round: {
    width: 58,
    height: 58,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
