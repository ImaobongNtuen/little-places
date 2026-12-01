import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  BackButton,
  Button,
  Card,
  Chip,
  EmptyState,
  PeoplePicker,
  PhotoPicker,
  Screen,
  ScreenHeader,
  SwitchRow,
  TextField,
  useToast,
} from '@/components/ui';
import { CircleCheck, Images } from '@/components/ui/icons';
import { FEELINGS } from '@/features/memories/MemoryForm';
import { usePlans } from '@/features/plan/PlansContext';
import { colors, fonts, spacing } from '@/theme';

/**
 * Finishing a plan. Photos turn it into a memory (with the people who were there);
 * no photos means it goes to "Things done" on your profile instead.
 */
export default function FinishPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getPlan, completePlan } = usePlans();
  const plan = id ? getPlan(id) : undefined;
  const toast = useToast();

  const [photos, setPhotos] = useState<string[]>([]);
  const [people, setPeople] = useState<string[]>(plan?.people ?? []);
  const [felt, setFelt] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [shared, setShared] = useState(false);

  if (!plan || plan.status === 'done') {
    return (
      <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
        <EmptyState
          title={plan ? 'Already done — look at you go!' : 'This plan’s gone'}
          body="Find it in your memories or under Things done on your profile."
          actionLabel="Go to Memories"
          onAction={() => router.replace('/memories')}
        />
      </Screen>
    );
  }

  const hasPhotos = photos.length > 0;

  const finish = () => {
    const result = completePlan(plan.id, {
      photoUris: photos,
      people,
      note: note.trim(),
      felt,
      shared: hasPhotos && shared,
    });
    toast(
      result === 'memory'
        ? 'Look at you go! Saved as a memory'
        : 'Look at you go! Added to Things done',
    );
    if (result === 'memory') {
      router.dismissTo('/memories');
    } else {
      // Profile is a pushed screen (not a tab): go back to the tabs, then open it.
      router.dismissTo('/');
      router.push('/profile');
    }
  };

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
      <View style={styles.head}>
        <AppText variant="label" color="textSecondary">
          Finish your plan
        </AppText>
        <AppText style={styles.title}>How did “{plan.title}” go?</AppText>
      </View>

      <View style={styles.block}>
        <AppText variant="label">Photos</AppText>
        <PhotoPicker photos={photos} onChange={setPhotos} />
        <Card tone="highlight" style={styles.hint}>
          <Images size={18} color={colors.deep} strokeWidth={1.8} />
          <AppText variant="small" color="deep" style={styles.flex}>
            {hasPhotos
              ? 'With photos, this becomes a memory you can keep (and share, if you like).'
              : 'No photos? No problem — we’ll add it to “Things done” on your profile.'}
          </AppText>
        </Card>
      </View>

      <PeoplePicker people={people} onChange={setPeople} label="Who was there?" />

      <View style={styles.block}>
        <AppText variant="label">How did it feel?</AppText>
        <View style={styles.chips}>
          {FEELINGS.map((f) => (
            <Chip
              key={f}
              label={f}
              selected={felt === f}
              onPress={() => setFelt(felt === f ? null : f)}
            />
          ))}
        </View>
      </View>

      <TextField
        label="A few words (optional)"
        placeholder="What made it good?"
        value={note}
        onChangeText={setNote}
        multiline
      />

      {hasPhotos && (
        <Card>
          <SwitchRow
            label="Share to Explore"
            description="Off = only you can see it. You can change this any time."
            value={shared}
            onValueChange={setShared}
          />
        </Card>
      )}

      <Button
        label={hasPhotos ? 'Save memory' : 'Mark as done'}
        icon={CircleCheck}
        fullWidth
        onPress={finish}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: 4 },
  title: { fontFamily: fonts.display.bold, fontSize: 28, lineHeight: 33, color: colors.text },
  block: { gap: spacing.sm },
  hint: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
