import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  BackButton,
  Button,
  Card,
  Screen,
  ScreenHeader,
  Sheet,
  SwitchRow,
  Tappable,
  useToast,
} from '@/components/ui';
import { Lock, LogOut, Mail, MapPin, Trash2 } from '@/components/ui/icons';
import { useAuth } from '@/features/auth/AuthContext';
import { useThingsDone } from '@/features/done/ThingsDoneContext';
import { useJournal } from '@/features/journal/JournalContext';
import { useLists } from '@/features/lists/ListsContext';
import { useMemories } from '@/features/memories/MemoriesContext';
import { useMyList } from '@/features/my-list/MyListContext';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { usePlans } from '@/features/plan/PlansContext';
import { clearAllLocalData } from '@/lib/storage';
import { deleteAccountOnServer } from '@/lib/supabase';
import { colors, layout, spacing } from '@/theme';

export default function SettingsScreen() {
  const { prefs, updatePrefs, resetAll: resetPrefs } = usePrefs();
  const myList = useMyList();
  const memories = useMemories();
  const plans = usePlans();
  const journal = useJournal();
  const lists = useLists();
  const thingsDone = useThingsDone();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();
  const auth = useAuth();

  const deleteEverything = async () => {
    setDeleting(true);
    // Server first: if that fails we keep local data and say so, rather than half-deleting.
    const ok = await deleteAccountOnServer();
    setDeleting(false);
    if (!ok) {
      toast('Couldn’t delete your account just now. Please try again.');
      return;
    }
    await clearAllLocalData();
    myList.resetAll();
    memories.resetAll();
    plans.resetAll();
    journal.resetAll();
    lists.resetAll();
    thingsDone.resetAll();
    resetPrefs();
    setConfirmOpen(false);
    router.replace('/onboarding');
  };

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="Settings" />}>
      <View style={styles.section}>
        <AppText variant="section">Account</AppText>
        {auth.session ? (
          <Card style={styles.account}>
            <View style={styles.accountRow}>
              <Mail size={20} color={colors.primaryInk} strokeWidth={layout.iconStroke} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {auth.profile?.display_name || 'Signed in'}
                  {auth.profile?.handle ? ` · @${auth.profile.handle}` : ''}
                </AppText>
                <AppText variant="meta" color="textSecondary" numberOfLines={1}>
                  {auth.email}
                </AppText>
              </View>
            </View>
            <Button
              label="Log out"
              icon={LogOut}
              variant="secondary"
              size="sm"
              onPress={async () => {
                await auth.signOut();
                toast('Logged out. Things on this phone stay here.');
              }}
            />
          </Card>
        ) : (
          <>
            <AppText variant="small" color="textSecondary">
              Make a free account to keep your lists, plans and memories safe.
            </AppText>
            <Button
              label="Sign up or log in"
              icon={Mail}
              fullWidth
              onPress={() => router.push('/auth')}
            />
          </>
        )}
      </View>

      <View style={styles.section}>
        <AppText variant="section">Your area</AppText>
        <AppText variant="small" color="textSecondary">
          Optional. Type any area or city, or use your location once. We never track you.
        </AppText>
        <Card padded={false}>
          <Tappable
            onPress={() => router.push('/area')}
            accessibilityLabel={prefs.area ? `Your area: ${prefs.area}. Change` : 'Set your area'}
            style={styles.areaRow}
          >
            <MapPin size={20} color={colors.primaryInk} strokeWidth={layout.iconStroke} />
            <AppText variant="bodyStrong" style={styles.flex} numberOfLines={1}>
              {prefs.area ?? 'Not set'}
            </AppText>
            <AppText variant="link" color="primaryInk">
              {prefs.area ? 'Change' : 'Set'}
            </AppText>
          </Tappable>
        </Card>
      </View>

      <Card>
        <SwitchRow
          label="Notifications"
          description="Off by default. Only likes, comments and follows."
          value={prefs.notifications}
          onValueChange={(notifications) => updatePrefs({ notifications })}
        />
      </Card>

      <Card tone="highlight" style={styles.privacy}>
        <View style={styles.privacyHead}>
          <Lock size={18} color={colors.deep} strokeWidth={layout.iconStroke} />
          <AppText variant="cardTitle" color="deep">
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
          This removes your lists, plans, memories, photos, things done, journal and settings for
          good. It can’t be undone.
        </AppText>
        <Button
          label={deleting ? 'Deleting…' : 'Yes, delete it all'}
          icon={Trash2}
          fullWidth
          disabled={deleting}
          onPress={deleteEverything}
        />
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
  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.md,
  },
  flex: { flex: 1 },
  account: { gap: spacing.sm },
  accountRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  privacy: { gap: 6 },
  privacyHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
