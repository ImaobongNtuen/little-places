import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, layout, radii, spacing, type ColorName, type ShadowSize } from '@/theme';

import { AppText } from './AppText';
import { StickerPressable } from './StickerPressable';
import type { LucideIcon } from './icons';

type Variant = 'primary' | 'dark' | 'secondary' | 'accent';

const variantColors: Record<Variant, { bg: string; fg: ColorName }> = {
  primary: { bg: colors.sky, fg: 'ink' },
  dark: { bg: colors.ink, fg: 'white' },
  secondary: { bg: colors.white, fg: 'ink' },
  accent: { bg: colors.garnet, fg: 'white' },
};

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: 'md' | 'sm';
  icon?: LucideIcon;
  disabled?: boolean;
  fullWidth?: boolean;
  shadow?: ShadowSize | 'none';
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  disabled,
  fullWidth,
  shadow = 'md',
  accessibilityHint,
  style,
}: Props) {
  const { bg, fg } = variantColors[variant];
  return (
    <StickerPressable
      onPress={onPress}
      disabled={disabled}
      shadow={shadow}
      radius={radii.pill}
      haptic
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      style={[fullWidth ? styles.fullWidth : styles.hug, style]}
      faceStyle={[
        styles.face,
        { backgroundColor: bg, minHeight: size === 'md' ? 52 : layout.minTouch },
        size === 'sm' && styles.faceSmall,
      ]}
    >
      <View style={styles.row}>
        {Icon && <Icon size={size === 'md' ? 20 : 18} color={colors[fg]} strokeWidth={2.25} />}
        <AppText variant="button" color={fg} style={size === 'sm' && styles.smallText}>
          {label}
        </AppText>
      </View>
    </StickerPressable>
  );
}

const styles = StyleSheet.create({
  hug: { alignSelf: 'flex-start' },
  fullWidth: { alignSelf: 'stretch' },
  face: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  faceSmall: { paddingHorizontal: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  smallText: { fontSize: 14 },
});
