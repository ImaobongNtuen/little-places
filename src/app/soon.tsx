import { useLocalSearchParams } from 'expo-router';

import { BackButton, EmptyState, Screen, ScreenHeader } from '@/components/ui';

/** Temporary destination for screens that arrive in later milestones. */
export default function SoonScreen() {
  const { title } = useLocalSearchParams<{ title?: string }>();

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
      <EmptyState
        title={title ? `${title} is on its way` : 'Coming soon'}
        body="We’re still building this bit. Check back after the next update."
      />
    </Screen>
  );
}
