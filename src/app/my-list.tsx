import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { BackButton, EmptyState, Screen, ScreenHeader, Segmented } from '@/components/ui';
import { getActivity } from '@/data/seed/activities';
import { collections } from '@/data/seed/home';
import { ActivityRow, TickCircle } from '@/features/activities/ActivityRow';
import { CollectionCard } from '@/features/home/PhotoTiles';
import { useMyList } from '@/features/my-list/MyListContext';
import { layout, spacing } from '@/theme';

const TABS = ['To do', 'Done', 'Lists'] as const;

/** My List lives inside Profile. Ticking is per activity only — no counters or progress. */
export default function MyListScreen() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('To do');
  const { listIds, isDone, toggleDone } = useMyList();
  const { width } = useWindowDimensions();
  const cardWidth = (width - layout.screenPadding * 2 - spacing.sm) / 2;

  const items = listIds.map(getActivity).filter((a) => a !== undefined);
  const shown = items.filter((a) => (tab === 'Done' ? isDone(a.id) : !isDone(a.id)));

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="My List" />}>
      <Segmented options={TABS} value={tab} onChange={setTab} />

      {tab === 'Lists' ? (
        <View style={styles.grid}>
          {collections.map((c) => (
            <CollectionCard
              key={c.id}
              collection={c}
              width={cardWidth}
              onPress={() => router.push(`/collections/${c.id}`)}
            />
          ))}
        </View>
      ) : shown.length === 0 ? (
        tab === 'To do' ? (
          <EmptyState
            title={items.length ? 'All ticked off' : 'Your list is empty'}
            body={
              items.length
                ? 'Look at you go! Find something new whenever you’re ready.'
                : 'Tap “Add to my list” on anything that looks fun and it’ll wait for you here.'
            }
            actionLabel="Find something"
            onAction={() => router.navigate('/')}
          />
        ) : (
          <EmptyState
            title="Nothing ticked yet"
            body="When you’ve done something on your list, tick it and it’ll land here."
          />
        )
      ) : (
        <View>
          {shown.map((a) => (
            <ActivityRow
              key={a.id}
              activity={a}
              onPress={() => router.push(`/activity/${a.id}`)}
              trailing={
                <TickCircle
                  checked={isDone(a.id)}
                  onPress={() => toggleDone(a.id)}
                  label={`${isDone(a.id) ? 'Unmark' : 'Mark'} ${a.title} as done`}
                />
              }
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
