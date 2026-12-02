import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { BackButton, EmptyState, Screen, ScreenHeader } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthContext';
import { colors } from '@/theme';

/** Where the email link lands: swap the one-time code for a session, then finish setup. */
export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{ code?: string; error_description?: string }>();
  const { finishFromLink } = useAuth();
  const [error, setError] = useState<string | null>(params.error_description ?? null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current || !params.code) return;
    started.current = true;
    finishFromLink(params.code).then((res) =>
      res.ok ? router.replace('/auth/setup') : setError(res.error),
    );
  }, [params.code, finishFromLink]);

  if (error || !params.code) {
    return (
      <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
        <EmptyState
          title="That link didn’t work"
          body={
            error ?? 'Links only work once and expire after a while. Ask for a new code instead.'
          }
          actionLabel="Try again"
          onAction={() => router.replace('/auth')}
        />
      </Screen>
    );
  }

  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primaryInk} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
});
