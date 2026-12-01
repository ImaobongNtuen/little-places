import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  BackButton,
  Button,
  Card,
  Chip,
  Screen,
  ScreenHeader,
  Sheet,
  SwitchRow,
} from '@/components/ui';
import { Lock, Trash2 } from '@/components/ui/icons';
import { useJournal } from '@/features/journal/JournalContext';
import { useMemories } from '@/features/memories/MemoriesContext';
import { useMyList } from '@/features/my-list/MyListContext';
import { AREAS, usePrefs } from '@/features/onboarding/PrefsContext';
import { usePlans } from '@/features/plan/PlansContext';
import { clearAllLocalData } from '@/lib/storage';
import { colors, layout, spacing } from '@/theme';

export default function SettingsScreen() {
  const { prefs, updatePrefs, resetAll: resetPrefs } = usePrefs();
  const myList = useMyList();
  const memories = useMemories();
  const plans = usePlans();
  const journal = useJournal();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const deleteEverything = async () => {
    await clearAllLocalData();
    myList.resetAll();
    memories.resetAll();
    plans.resetAll();
    journal.resetAll();
    resetPrefs();
    setConfirmOpen(false);
    router.replace('/onboarding');
  };

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="Settings" />}>
      <View style={styles.section}>
        <AppText variant="section">Your area</AppText>
        <AppText variant="small" color="textSecondary">
          Optional. Used for “Nearby”. We never track your location.
        </AppText>
        <View style={styles.chips}>
          {AREAS.map((a) => (
            <Chip
              key={a}
              label={a}
              selected={prefs.area === a}
              onPress={() => updatePrefs({ area: prefs.area === a ? null : a })}
            />
          ))}
        </View>
      </View>

      <Card>
        <SwitchRow
          label="Notifications"
          description="Off by default. Only likes, comments and follows."
          value={prefs.notifications}
          onValueChange={(notifications) => updatePrefs({ notifications })}
        />
      </Card>

      <Card tone="lilac" style={styles.privacy}>
        <View style={styles.privacyHead}>
          <Lock size={18} color={colors.garnetDeep} strokeWidth={layout.iconStroke} />
          <AppText variant="cardTitle" color="garnetDeep">
            Privacy, simply
          </AppText>
        </View>
        <AppText color="textSecondary">
          Your list, plans and memories are private by default. A memory only appears in Explore if
          you switch on “Share to Explore”, and you can switch it off any time. Your journal is
          never shared.
        </AppText>
      </Card>

      <Button
        label="Delete my account and data"
        icon={Trash2}
        variant="secondary"
        fullWidth
        onPress={() => setConfirmOpen(true)}
      />

      <Sheet
        visible={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        accessibilityLabel="Delete everything?"
      >
        <AppText variant="section">Delete everything?</AppText>
        <AppText color="textSecondary">
          This removes your list, plans, memories, photos, journal and settings for good. It can’t
          be undone.
        </AppText>
        <Button label="Yes, delete it all" icon={Trash2} fullWidth onPress={deleteEverything} />
        <Button
          label="Keep my account"
          variant="secondary"
          fullWidth
          onPress={() => setConfirmOpen(false)}
        />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, paddingTop: spacing.xs },
  privacy: { gap: 6 },
  privacyHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
