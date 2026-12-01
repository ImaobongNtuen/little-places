import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, layout, radii, spacing, type ColorName } from '@/theme';

import { AppText } from './AppText';
import type { LucideIcon } from './icons';
import { Tappable } from './Tappable';

type Variant = 'primary' | 'outline' | 'secondary';

const variants: Record<Variant, { bg: string; border: string; fg: ColorName }> = {
  primary: { bg: colors.primary, border: colors.primary, fg: 'text' },
  outline: { bg: colors.white, border: colors.primaryInk, fg: 'primaryInk' },
  secondary: { bg: colors.white, border: colors.border, fg: 'text' },
};

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: 'md' | 'sm';
  icon?: LucideIcon;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

/** Pill button. Use one primary (light blue) button per card or area. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  disabled,
  fullWidth,
  accessibilityHint,
  style,
}: Props) {
  const v = variants[variant];
  const height = size === 'md' ? layout.minTouch : 36;
  return (
    <Tappable
      onPress={onPress}
      disabled={disabled}
      haptic
      visualSize={height}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      style={[
        styles.base,
        {
          height,
          backgroundColor: v.bg,
          borderColor: v.border,
          paddingHorizontal: size === 'md' ? spacing.lg : spacing.md,
        },
        fullWidth ? styles.full : styles.hug,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.row}>
        {Icon && <Icon size={size === 'md' ? 17 : 15} color={colors[v.fg]} strokeWidth={2.4} />}
        <AppText variant={size === 'md' ? 'button' : 'link'} color={v.fg}>
          {label}
        </AppText>
      </View>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hug: { alignSelf: 'flex-start' },
  full: { alignSelf: 'stretch' },
  disabled: { opacity: 0.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
