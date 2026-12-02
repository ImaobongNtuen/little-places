import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  BackButton,
  Button,
  Chip,
  PeoplePicker,
  Screen,
  ScreenHeader,
  TextField,
  useToast,
} from '@/components/ui';
import { activities, getActivity } from '@/data/seed/activities';
import { ActivityRow, TickCircle } from '@/features/activities/ActivityRow';
import { useMyList } from '@/features/my-list/MyListContext';
import { usePlans } from '@/features/plan/PlansContext';
import { WeekStrip } from '@/features/plan/WeekStrip';
import { spacing } from '@/theme';

export default function NewPlanScreen() {
  const params = useLocalSearchParams<{ activityId?: string; date?: string }>();
  const { addPlan } = usePlans();
  const { listIds } = useMyList();
  const toast = useToast();

  const first = params.activityId ? getActivity(params.activityId) : undefined;
  const [title, setTitle] = useState(first ? first.title : '');
  const [date, setDate] = useState<string | null>(params.date ?? null);
  const [someday, setSomeday] = useState(!params.date);
  const [stops, setStops] = useState<string[]>(first ? [first.id] : []);
  const [people, setPeople] = useState<string[]>([]);

  // Picked stops first (so you can always see and untick them), then My List, then the rest.
  const picked = stops.map(getActivity).filter((a) => a !== undefined);
  const suggestions = [
    ...picked,
    ...[
      ...listIds.map(getActivity).filter((a) => a !== undefined),
      ...activities.filter((a) => !listIds.includes(a.id)),
    ]
      .filter((a) => !stops.includes(a.id))
      .slice(0, Math.max(0, 12 - picked.length)),
  ];

  const toggle = (id: string) =>
    setStops((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const canSave = title.trim().length > 0 && stops.length > 0 && (someday || date);

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="New plan" />}>
      <TextField
        label="What’s the plan?"
        placeholder="e.g. Slow Saturday"
        value={title}
        onChangeText={setTitle}
      />

      <View style={styles.block}>
        <AppText variant="label">When?</AppText>
        <WeekStrip
          selected={someday ? null : date}
          onSelect={(d) => {
            setDate(d);
            setSomeday(false);
          }}
        />
        <Chip
          label="Someday — no date yet"
          selected={someday}
          onPress={() => setSomeday((s) => !s)}
        />
      </View>

      <PeoplePicker people={people} onChange={setPeople} />

      <View style={styles.block}>
        <AppText variant="label">Stops {stops.length ? `· ${stops.length} picked` : ''}</AppText>
        {suggestions.map((a) => (
          <ActivityRow
            key={a.id}
            activity={a}
            onPress={() => toggle(a.id)}
            trailing={
              <TickCircle
                checked={stops.includes(a.id)}
                onPress={() => toggle(a.id)}
                label={`Add ${a.title}`}
              />
            }
          />
        ))}
      </View>

      <Button
        label={canSave ? 'Save plan' : 'Add a name, a day and a stop'}
        fullWidth
        disabled={!canSave}
        onPress={() => {
          addPlan({
            title: title.trim(),
            date: someday ? null : date,
            time: null,
            activityIds: stops,
            people,
          });
          toast(
            people.length
              ? `Plan saved with ${people.length} ${people.length === 1 ? 'person' : 'people'}`
              : 'Plan saved',
          );
          router.back();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.sm },
});
