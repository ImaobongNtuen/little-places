import { Image } from 'expo-image';
import { useState } from 'react';
import { FlatList, StyleSheet, View, useWindowDimensions } from 'react-native';

import { AppText, Button, Card, CarouselDots, EmptyState, IconButton } from '@/components/ui';
import { Bookmark, Check, X } from '@/components/ui/icons';
import { challenges } from '@/data/seed/home';
import { seedImages } from '@/data/seed/images';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { layout, radii, spacing } from '@/theme';

type ChallengeState = 'done' | 'saved' | 'skipped';

/** Lilac challenge cards. "Did it!" ticks just this one challenge; ✕ skips to the next. */
export function ChallengeCarousel() {
  const { width } = useWindowDimensions();
  const cardWidth = width - layout.screenPadding * 2;
  const [states, setStates] = useState<Record<string, ChallengeState | undefined>>({});
  const [index, setIndex] = useState(0);
  const gate = useSignUpGate();

  const visible = challenges.filter((c) => states[c.id] !== 'skipped');

  const setState = (id: string, next: ChallengeState | undefined) =>
    setStates((s) => ({ ...s, [id]: s[id] === next ? undefined : next }));

  const skip = (id: string) => {
    setStates((s) => ({ ...s, [id]: 'skipped' }));
    setIndex((i) => Math.min(i, Math.max(visible.length - 2, 0)));
  };

  if (visible.length === 0) {
    return (
      <EmptyState
        title="All caught up"
        body="You’ve seen every little challenge for now. New ones soon."
      />
    );
  }

  return (
    <View style={styles.wrap}>
      <FlatList
        data={visible}
        keyExtractor={(c) => c.id}
        horizontal
        pagingEnabled={false}
        snapToInterval={cardWidth + spacing.sm}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        onMomentumScrollEnd={(e) =>
          setIndex(Math.round(e.nativeEvent.contentOffset.x / (cardWidth + spacing.sm)))
        }
        renderItem={({ item }) => {
          const state = states[item.id];
          return (
            <Card tone="lilac" style={[styles.card, { width: cardWidth }]}>
              <View style={styles.top}>
                <Image source={seedImages[item.image]} style={styles.thumb} contentFit="cover" />
                <View style={styles.text}>
                  <AppText variant="cardTitle" color="garnetDeep">
                    {item.title}
                  </AppText>
                  <AppText variant="small" color="textSecondary">
                    {state === 'done' ? 'Look at you go!' : item.subtitle}
                  </AppText>
                </View>
              </View>
              <View style={styles.actions}>
                <Button
                  label={state === 'done' ? 'Done' : 'Did it!'}
                  icon={Check}
                  size="sm"
                  variant={state === 'done' ? 'outline' : 'primary'}
                  onPress={() => gate(() => setState(item.id, 'done'))}
                />
                <View style={styles.spacer} />
                <IconButton
                  icon={Bookmark}
                  size={36}
                  appearance="plain"
                  active={state === 'saved'}
                  accessibilityLabel={state === 'saved' ? 'Saved. Tap to unsave' : 'Save for later'}
                  onPress={() => gate(() => setState(item.id, 'saved'))}
                />
                <IconButton
                  icon={X}
                  size={36}
                  appearance="plain"
                  accessibilityLabel="Skip this challenge"
                  onPress={() => skip(item.id)}
                />
              </View>
            </Card>
          );
        }}
      />
      <CarouselDots count={visible.length} index={Math.min(index, visible.length - 1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  list: { paddingHorizontal: layout.screenPadding, gap: spacing.sm },
  card: { gap: spacing.md - 2 },
  top: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  thumb: { width: 64, height: 64, borderRadius: radii.sm + 2 },
  text: { flex: 1, gap: 3 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  spacer: { flex: 1 },
});
