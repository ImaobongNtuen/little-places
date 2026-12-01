import { router, useLocalSearchParams } from 'expo-router';

import { BackButton, EmptyState, Screen, ScreenHeader } from '@/components/ui';
import { placeCategories } from '@/data/seed/home';

/** Only places the team has verified are ever shown. None are verified yet. */
export default function PlaceCategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = placeCategories.find((p) => p.id === id);

  return (
    <Screen
      withTabBar={false}
      header={<ScreenHeader left={<BackButton />} title={category?.label ?? 'Places'} />}
    >
      <EmptyState
        title="We’re still scouting these"
        body="We only list places our team has checked in person. Until then, here are ideas you can do anywhere."
        actionLabel="See things to do"
        onAction={() => router.push('/activities')}
      />
    </Screen>
  );
}
