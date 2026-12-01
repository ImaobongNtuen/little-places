import { useEffect, type ReactNode } from 'react';
import {
  StyleSheet,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useReduceMotion } from '@/lib/motion';
import { colors, radii, spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { LogoMark } from './Logo';
import { Sparkle } from './Sparkle';

type EmptyStateProps = {
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  art?: ReactNode;
};

/** Friendly empty state. Every list and screen needs one. */
export function EmptyState({ title, body, actionLabel, onAction, art }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      {art ?? <EmptyArt />}
      <AppText variant="section" align="center">
        {title}
      </AppText>
      {body && (
        <AppText color="textSecondary" align="center" style={styles.body}>
          {body}
        </AppText>
      )}
      {actionLabel && onAction && (
        <Button label={actionLabel} onPress={onAction} size="sm" style={styles.action} />
      )}
    </View>
  );
}

export function ErrorState({
  onRetry,
  title = 'Hmm, that didn’t load',
  body = 'Check your connection and give it another go.',
}: {
  onRetry?: () => void;
  title?: string;
  body?: string;
}) {
  return (
    <EmptyState
      title={title}
      body={body}
      actionLabel={onRetry ? 'Try again' : undefined}
      onAction={onRetry}
    />
  );
}

/** Pulsing placeholder block for loading states. Static when reduce motion is on. */
export function Skeleton({
  width = '100%',
  height = 16,
  radius = radii.sm,
  style,
}: {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduceMotion = useReduceMotion();
  const t = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(t);
      t.value = 0;
      return;
    }
    t.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
    return () => cancelAnimation(t);
  }, [reduceMotion, t]);

  const pulse = useAnimatedStyle(() => ({ opacity: 0.55 + 0.45 * t.value }));

  return (
    <Animated.View
      accessible={false}
      style={[
        { width, height, borderRadius: radius, backgroundColor: colors.border },
        pulse,
        style,
      ]}
    />
  );
}

function EmptyArt() {
  return (
    <View style={styles.art} accessible={false}>
      <View style={styles.artCircle} />
      <LogoMark size={48} />
      <Sparkle size={12} color="sparkleCoral" style={styles.artSparkle} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  body: { maxWidth: 300 },
  action: { alignSelf: 'center', marginTop: spacing.sm },
  art: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  artCircle: {
    ...StyleSheet.absoluteFill,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
  artSparkle: { position: 'absolute', top: 14, left: 18 },
});
