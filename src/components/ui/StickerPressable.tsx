import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useReduceMotion } from '@/lib/motion';
import { borders, colors, motion, radii, shadowOffsets, type ShadowSize } from '@/theme';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  /** Hard ink shadow size, or 'none' for a flat sticker. */
  shadow?: ShadowSize | 'none';
  radius?: number;
  /** Style of the visible sticker face (background, padding, size). */
  faceStyle?: StyleProp<ViewStyle>;
  /** Style of the outer wrapper (margins, flex, alignSelf). */
  style?: StyleProp<ViewStyle>;
  haptic?: boolean;
};

/**
 * Base for every tappable sticker: an ink border, a hard offset shadow, and on press
 * the face slides toward its shadow so the shadow shrinks — like pressing a sticker.
 */
export function StickerPressable({
  children,
  shadow = 'md',
  radius = radii.md,
  faceStyle,
  style,
  haptic = false,
  disabled,
  onPressIn,
  onPressOut,
  accessibilityRole = 'button',
  ...rest
}: Props) {
  const reduceMotion = useReduceMotion();
  const offset = shadow === 'none' ? 0 : shadowOffsets[shadow];
  const depth = Math.min(motion.pressDepth, offset || motion.pressDepth);
  const pressed = useSharedValue(0);

  const faceAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pressed.value * depth }, { translateY: pressed.value * depth }],
  }));

  const setPressed = (to: 0 | 1) => {
    pressed.value = reduceMotion ? to : withSpring(to, motion.pressSpring);
  };

  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled: !!disabled, ...rest.accessibilityState }}
      disabled={disabled}
      onPressIn={(e) => {
        setPressed(1);
        if (haptic) Haptics.selectionAsync().catch(() => {});
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(0);
        onPressOut?.(e);
      }}
      style={[{ paddingRight: offset, paddingBottom: offset }, style]}
      {...rest}
    >
      {offset > 0 && (
        <View
          pointerEvents="none"
          style={[styles.shadow, { top: offset, left: offset, borderRadius: radius }]}
        />
      )}
      <Animated.View
        style={[
          styles.face,
          { borderRadius: radius },
          faceStyle,
          disabled && styles.disabled,
          faceAnimatedStyle,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shadow: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: colors.ink,
  },
  face: {
    backgroundColor: colors.white,
    borderWidth: borders.width,
    borderColor: borders.color,
    overflow: 'hidden',
  },
  disabled: {
    opacity: 0.55,
  },
});
