import * as Haptics from 'expo-haptics';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { useReduceMotion } from '@/lib/motion';
import { layout } from '@/theme';

type Props = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** Visual height of the element; hitSlop tops it up to the 44pt minimum. */
  visualSize?: number;
  haptic?: boolean;
};

/** Base for everything tappable: gentle press feedback and a 44pt touch target. */
export function Tappable({
  style,
  visualSize,
  haptic = false,
  onPressIn,
  accessibilityRole = 'button',
  hitSlop,
  ...rest
}: Props) {
  const reduceMotion = useReduceMotion();
  const slop =
    hitSlop ??
    (visualSize && visualSize < layout.minTouch
      ? Math.ceil((layout.minTouch - visualSize) / 2)
      : undefined);

  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      hitSlop={slop}
      onPressIn={(e) => {
        if (haptic) Haptics.selectionAsync().catch(() => {});
        onPressIn?.(e);
      }}
      style={({ pressed }) => [
        style,
        pressed && { opacity: 0.85 },
        pressed && !reduceMotion && { transform: [{ scale: 0.98 }] },
      ]}
      {...rest}
    />
  );
}
