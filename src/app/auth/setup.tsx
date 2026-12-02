import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import {
  AppText,
  Avatar,
  Button,
  Screen,
  ScreenHeader,
  TextField,
  useToast,
} from '@/components/ui';
import { useAuth } from '@/features/auth/AuthContext';
import { handleProblem, normalizeHandle, suggestHandle } from '@/features/auth/handle';
import { colors, spacing } from '@/theme';

type Check = 'idle' | 'checking' | 'free' | 'taken';

/** After the first sign-in: a name and a unique @handle. Returning people skip straight past. */
export default function ProfileSetupScreen() {
  const { profile, session, loading, saveProfile, isHandleFree } = useAuth();
  const toast = useToast();
  const [name, setName] = useState('');
  // null = still following the name's suggestion; a string once they type their own.
  const [typedHandle, setTypedHandle] = useState<string | null>(null);
  const [lookup, setLookup] = useState<{ handle: string; free: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const welcomed = useRef(false);

  // Already set up (logging back in)? Say hi and go back to where they were.
  useEffect(() => {
    if (welcomed.current || loading || !profile?.handle) return;
    welcomed.current = true;
    toast(`Welcome back${profile.display_name ? `, ${profile.display_name}` : ''}!`);
    router.back();
  }, [loading, profile, toast]);

  // Suggest a handle from the name until they edit it themselves.
  const handle = typedHandle ?? suggestHandle(name);
  const problem = handle ? handleProblem(handle) : null;

  // Check availability shortly after they stop typing.
  useEffect(() => {
    if (!handle || problem) return;
    const t = setTimeout(async () => setLookup({ handle, free: await isHandleFree(handle) }), 400);
    return () => clearTimeout(t);
  }, [handle, problem, isHandleFree]);

  const check: Check =
    !handle || problem
      ? 'idle'
      : lookup?.handle !== handle
        ? 'checking'
        : lookup.free
          ? 'free'
          : 'taken';

  const canSave = name.trim().length > 0 && !!handle && !problem && check === 'free' && !busy;

  const save = async () => {
    if (!canSave) return;
    setBusy(true);
    setError(null);
    const res = await saveProfile({ display_name: name.trim(), handle: normalizeHandle(handle) });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`Welcome, ${name.trim()}!`);
    router.back();
  };

  if (!session || loading || profile?.handle) {
    return (
      <Screen withTabBar={false}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primaryInk} />
        </View>
      </Screen>
    );
  }

  const hint =
    problem ??
    (check === 'checking'
      ? 'Checking…'
      : check === 'taken'
        ? 'Taken — try another'
        : check === 'free'
          ? `@${normalizeHandle(handle)} is yours`
          : 'How friends find you');

  return (
    <Screen withTabBar={false} header={<ScreenHeader title="Nice to meet you" />}>
      <View style={styles.head}>
        <Avatar size={84} />
        <AppText color="textSecondary" align="center">
          Pick a name and an @handle. You can change them later.
        </AppText>
      </View>

      <TextField
        label="Your name"
        placeholder="e.g. Ada Obi"
        value={name}
        onChangeText={setName}
        maxLength={40}
        autoCapitalize="words"
        textContentType="name"
        autoFocus
      />
      <View style={styles.field}>
        <TextField
          label="@handle"
          placeholder="e.g. ada.obi"
          value={handle}
          onChangeText={(t) => setTypedHandle(normalizeHandle(t))}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={21}
        />
        <AppText
          variant="meta"
          style={{
            color:
              problem || check === 'taken'
                ? colors.notify
                : check === 'free'
                  ? colors.primaryInk
                  : colors.textSecondary,
          }}
        >
          {hint}
        </AppText>
      </View>

      {error && <AppText style={styles.error}>{error}</AppText>}
      <Button label={busy ? 'Saving…' : 'Done'} fullWidth disabled={!canSave} onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: spacing.xxl * 4 },
  head: { alignItems: 'center', gap: spacing.sm },
  field: { gap: 4 },
  error: { color: colors.notify },
});
