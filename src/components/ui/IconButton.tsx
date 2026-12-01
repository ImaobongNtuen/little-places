import type { ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, layout, radii, shadows } from '@/theme';

import type { LucideIcon } from './icons';
import { Tappable } from './Tappable';

type Props = {
  icon: LucideIcon;
  accessibilityLabel: string;
  onPress?: () => void;
  size?: number;
  /** 'float' = white circle with a shadow (on photos); 'outline' = thin border (headers). */
  appearance?: 'float' | 'outline' | 'plain';
  active?: boolean;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Round white icon button, e.g. bookmark on a photo card or the bell in the header. */
export function IconButton({
  icon: Icon,
  accessibilityLabel,
  onPress,
  size = 40,
  appearance = 'outline',
  active = false,
  children,
  style,
}: Props) {
  return (
    <Tappable
      onPress={onPress}
      visualSize={size}
      haptic
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: active }}
      style={[
        styles.base,
        { width: size, height: size },
        appearance === 'outline' && styles.outline,
        appearance === 'float' && shadows.card,
        style,
      ]}
    >
      <Icon
        size={Math.round(size * 0.46)}
        color={active ? colors.primaryInk : colors.text}
        fill={active ? colors.primaryInk : 'none'}
        strokeWidth={layout.iconStroke}
      />
      {children}
    </Tappable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outline: { borderWidth: 1, borderColor: colors.border },
});
