import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useReduceMotion } from '@/lib/motion';
import { spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { CloudCircle, Sparkle } from './Decor';

type EmptyStateProps = {
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Optional illustration; defaults to a sparkle cluster on a cloud. */
  art?: ReactNode;
};

/** Playful empty state. Every list and screen needs one. */
export function EmptyState({ title, body, actionLabel, onAction, art }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      {art ?? <SparkleCluster />}
      <AppText variant="h3" align="center">
        {title}
      </AppText>
      {body && (
        <AppText color="stone" align="center" style={styles.body}>
          {body}
        </AppText>
      )}
      {actionLabel && onAction && (
        <Button label={actionLabel} onPress={onAction} size="sm" style={styles.action} />
      )}
    </View>
  );
}

type ErrorStateProps = {
  onRetry?: () => void;
  title?: string;
  body?: string;
};

export function ErrorState({
  onRetry,
  title = "Well, that didn't go to plan.",
  body = 'Check your connection and give it another go.',
}: ErrorStateProps) {
  return (
    <EmptyState
      title={title}
      body={body}
      actionLabel={onRetry ? 'Try again' : undefined}
      onAction={onRetry}
    />
  );
}

export function LoadingState({ caption = 'Hang on a sec…' }: { caption?: string }) {
  const reduceMotion = useReduceMotion();
  const t = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(t);
      t.value = 0;
      return;
    }
    t.value = withRepeat(
      withSequence(withTiming(1, { duration: 450 }), withTiming(0, { duration: 450 })),
      -1,
    );
    return () => cancelAnimation(t);
  }, [reduceMotion, t]);

  const bounce = useAnimatedStyle(() => ({
    transform: [{ translateY: -6 * t.value }, { rotate: `${t.value * 45}deg` }],
  }));

  return (
    <View style={styles.wrap} accessibilityRole="progressbar" accessibilityLabel={caption}>
      <Animated.View style={bounce}>
        <Sparkle size={34} />
      </Animated.View>
      <AppText color="stone">{caption}</AppText>
    </View>
  );
}

function SparkleCluster() {
  return (
    <View style={styles.cluster}>
      <CloudCircle size={96} style={StyleSheet.absoluteFill} />
      <Sparkle size={34} style={{ position: 'absolute', top: 26, left: 30 }} />
      <Sparkle size={16} style={{ position: 'absolute', top: 14, right: 18 }} />
      <Sparkle size={12} style={{ position: 'absolute', bottom: 18, right: 26 }} />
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
  cluster: { width: 96, height: 96, marginBottom: spacing.xs },
});
