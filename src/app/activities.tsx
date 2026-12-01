import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { BackButton, Chip, EmptyState, Screen, ScreenHeader } from '@/components/ui';
import { activities } from '@/data/seed/activities';
import type { Category } from '@/data/seed/types';
import { ActivityRow } from '@/features/activities/ActivityRow';
import { layout, spacing } from '@/theme';

const FILTERS: { value: Category | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'food', label: 'Food' },
  { value: 'move', label: 'Move' },
  { value: 'outdoors', label: 'Outdoors' },
  { value: 'creative', label: 'Creative' },
  { value: 'culture', label: 'Culture' },
  { value: 'nights', label: 'Nights in & out' },
  { value: 'kind', label: 'Doing good' },
];

/** "See all" for Things to do. */
export default function ActivitiesScreen() {
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const list = activities.filter(
    (a) => a.status === 'published' && (filter === 'all' || a.category === filter),
  );

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="Things to do" />}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chips}
      >
        {FILTERS.map((f) => (
          <Chip
            key={f.value}
            label={f.label}
            selected={filter === f.value}
            onPress={() => setFilter(f.value)}
          />
        ))}
      </ScrollView>
      {list.length === 0 ? (
        <EmptyState title="Nothing here yet" body="We’re adding more ideas all the time." />
      ) : (
        <View>
          {list.map((a) => (
            <ActivityRow key={a.id} activity={a} onPress={() => router.push(`/activity/${a.id}`)} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chipScroll: { marginHorizontal: -layout.screenPadding },
  chips: { gap: spacing.xs, paddingHorizontal: layout.screenPadding },
});
