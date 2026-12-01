import { router } from 'expo-router';

import { BackButton, Card, EmptyState, Screen, ScreenHeader, SwitchRow } from '@/components/ui';
import { usePrefs } from '@/features/onboarding/PrefsContext';

export default function NotificationsScreen() {
  const { prefs, updatePrefs } = usePrefs();

  return (
    <Screen
      withTabBar={false}
      header={<ScreenHeader left={<BackButton />} title="Notifications" />}
    >
      <EmptyState
        title="Nothing new yet"
        body="When people like or comment on memories you’ve shared, you’ll see it here."
        actionLabel="Share a memory"
        onAction={() => router.navigate('/memories')}
      />
      <Card>
        <SwitchRow
          label="Push notifications"
          description="Off by default. We’ll only ping you about likes, comments and follows."
          value={prefs.notifications}
          onValueChange={(notifications) => updatePrefs({ notifications })}
        />
      </Card>
    </Screen>
  );
}
