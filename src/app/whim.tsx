import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import {
  AppText,
  BackButton,
  Button,
  Card,
  Chip,
  EmptyState,
  IconButton,
  Screen,
  ScreenHeader,
  useToast,
} from '@/components/ui';
import { Bookmark, Dice5, Pencil, RefreshCw, Sparkles } from '@/components/ui/icons';
import { activities } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import { budgetLabels, timeLabels, type Mood } from '@/data/seed/types';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { useMyList } from '@/features/my-list/MyListContext';
import { findWhimMatches, shuffled, type WhimAnswers } from '@/features/whim/match';
import { useReduceMotion } from '@/lib/motion';
import { colors, radii, spacing } from '@/theme';

const TIME: { value: WhimAnswers['time']; label: string }[] = [
  { value: 'under1h', label: 'Under an hour' },
  { value: '1to2h', label: '1–2 hours' },
  { value: '2to3h', label: '2–3 hours' },
  { value: 'halfDay', label: 'Half a day' },
];
const BUDGET: { value: WhimAnswers['budget']; label: string }[] = [
  { value: 'free', label: 'Free' },
  { value: 'low', label: 'Low' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'flexible', label: 'Flexible' },
];
const MOOD: { value: Mood; label: string }[] = [
  { value: 'chill', label: 'Chill' },
  { value: 'social', label: 'Social' },
  { value: 'adventurous', label: 'Adventurous' },
  { value: 'creative', label: 'Creative' },
  { value: 'romantic', label: 'Romantic' },
  { value: 'active', label: 'Active' },
];
const SETTING: { value: WhimAnswers['setting']; label: string }[] = [
  { value: 'indoor', label: 'Indoors' },
  { value: 'outdoor', label: 'Outdoors' },
  { value: 'either', label: 'Either' },
];

type Spin = { queue: string[]; index: number; fudged: boolean } | 'none' | null;

export default function WhimScreen() {
  const [answers, setAnswers] = useState<Partial<WhimAnswers>>({});
  const [spin, setSpin] = useState<Spin>(null);
  const reduceMotion = useReduceMotion();
  const { isSaved, toggleSaved } = useMyList();
  const gate = useSignUpGate();
  const toast = useToast();

  const complete =
    answers.time && answers.budget && answers.mood && answers.setting
      ? (answers as WhimAnswers)
      : null;

  const findOne = () => {
    if (!complete) return;
    const result = findWhimMatches(activities, complete);
    if (result.kind === 'none') return setSpin('none');
    setSpin({
      queue: shuffled(result.activities.map((a) => a.id)),
      index: 0,
      fudged: result.fudgedMood,
    });
  };

  const tryAnother = () => {
    if (!spin || spin === 'none') return;
    if (spin.queue.length < 2) {
      toast('That’s the only match — change your answers for more');
      return;
    }
    // Cycles through every match without repeats, then starts a fresh shuffle.
    if (spin.index + 1 < spin.queue.length) setSpin({ ...spin, index: spin.index + 1 });
    else setSpin({ ...spin, queue: shuffled(spin.queue), index: 0 });
  };

  const header = <ScreenHeader left={<BackButton />} title="On a Whim" />;

  if (spin === 'none') {
    return (
      <Screen withTabBar={false} header={header}>
        <EmptyState
          title="Nothing fits just yet"
          body="Nothing matches all of that right now. Try a little more time or a flexible budget."
          actionLabel="Change my answers"
          onAction={() => setSpin(null)}
        />
      </Screen>
    );
  }

  if (spin) {
    const activity = activities.find((a) => a.id === spin.queue[spin.index]);
    if (!activity) return null;
    const saved = isSaved(activity.id);
    const seenAll = spin.index === spin.queue.length - 1 && spin.queue.length > 1;
    return (
      <Screen withTabBar={false} header={header}>
        {spin.fudged && (
          <View style={styles.fudged}>
            <Sparkles size={16} color={colors.deep} strokeWidth={1.8} />
            <AppText variant="small" color="deep" style={styles.flex}>
              We fudged the vibe a bit — nothing matched that mood exactly.
            </AppText>
          </View>
        )}
        <Animated.View
          key={activity.id}
          entering={reduceMotion ? undefined : ZoomIn.springify().damping(14)}
        >
          <Card padded={false} style={styles.result}>
            <Image source={seedImages[activity.image]} style={styles.photo} contentFit="cover" />
            <IconButton
              icon={Bookmark}
              appearance="float"
              size={36}
              active={saved}
              accessibilityLabel={saved ? 'Saved. Tap to unsave' : 'Save'}
              onPress={() => gate(() => toggleSaved(activity.id))}
              style={styles.bookmark}
            />
            <View style={styles.resultBody}>
              <AppText variant="title" style={styles.resultTitle}>
                {activity.title}
              </AppText>
              <AppText color="textSecondary">{activity.description}</AppText>
              <AppText variant="meta" color="textSecondary">
                {timeLabels[activity.timeBucket]} · {budgetLabels[activity.budget]}
              </AppText>
            </View>
          </Card>
        </Animated.View>
        <View style={styles.resultActions}>
          <Button
            label="Let’s do it"
            fullWidth
            onPress={() => router.push(`/activity/${activity.id}`)}
          />
          <Button
            label={seenAll ? 'Start over' : 'Try another'}
            icon={RefreshCw}
            variant="outline"
            fullWidth
            onPress={tryAnother}
          />
          <Button
            label="Change my answers"
            icon={Pencil}
            variant="secondary"
            fullWidth
            onPress={() => setSpin(null)}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen withTabBar={false} header={header}>
      <AppText color="textSecondary">Tell us a little. We’ll pick one thing.</AppText>
      <Question
        label="How much time have you got?"
        options={TIME}
        value={answers.time}
        onChange={(time) => setAnswers((a) => ({ ...a, time }))}
      />
      <Question
        label="Budget?"
        options={BUDGET}
        value={answers.budget}
        onChange={(budget) => setAnswers((a) => ({ ...a, budget }))}
      />
      <Question
        label="What’s the mood?"
        options={MOOD}
        value={answers.mood}
        onChange={(mood) => setAnswers((a) => ({ ...a, mood }))}
      />
      <Question
        label="In or out?"
        options={SETTING}
        value={answers.setting}
        onChange={(setting) => setAnswers((a) => ({ ...a, setting }))}
      />
      <Button
        label={complete ? 'Find me something' : 'Answer all four to spin'}
        icon={Dice5}
        fullWidth
        disabled={!complete}
        onPress={findOne}
      />
    </Screen>
  );
}

function Question<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T | undefined;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.question}>
      <AppText variant="cardTitle">{label}</AppText>
      <View style={styles.chips} accessibilityRole="radiogroup">
        {options.map((o) => (
          <Chip
            key={o.value}
            label={o.label}
            selected={o.value === value}
            onPress={() => onChange(o.value)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  question: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  fudged: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: radii.card,
    backgroundColor: colors.highlight,
  },
  flex: { flex: 1 },
  result: { overflow: 'hidden', transform: [{ rotate: '-1deg' }] },
  photo: { width: '100%', height: 220, backgroundColor: colors.surface },
  bookmark: { position: 'absolute', top: 12, right: 12 },
  resultBody: { padding: spacing.md, gap: spacing.xs },
  resultTitle: { fontSize: 24, lineHeight: 30 },
  resultActions: { gap: spacing.sm },
});
