import { router } from 'expo-router';
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, LogoMark, Sheet, Tappable } from '@/components/ui';
import { Mail } from '@/components/ui/icons';
import { spacing } from '@/theme';

/**
 * Guests browse freely and are asked to sign up only when they save, plan, log a memory,
 * like, comment or post. Accounts arrive with Supabase (M4); until then "Maybe later"
 * keeps the action on this phone and we don't ask again this session.
 */
const GateContext = createContext<(action: () => void) => void>((a) => a());

export function SignUpGateProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const askedThisSession = useRef(false);
  const pending = useRef<(() => void) | null>(null);

  const gate = useCallback((action: () => void) => {
    if (askedThisSession.current) return action();
    askedThisSession.current = true;
    pending.current = action;
    setVisible(true);
  }, []);

  const close = () => {
    setVisible(false);
    pending.current = null;
  };

  const later = () => {
    pending.current?.();
    close();
  };

  const signUp = () => {
    close();
    router.push({ pathname: '/soon', params: { title: 'Sign up' } });
  };

  return (
    <GateContext.Provider value={gate}>
      {children}
      <Sheet visible={visible} onClose={close} accessibilityLabel="Make a free account">
        <View style={styles.center}>
          <LogoMark size={50} />
          <AppText variant="title" align="center" style={styles.title}>
            Keep this for later?
          </AppText>
          <AppText color="textSecondary" align="center">
            Make a free account to save your list, plans and memories. Everything stays private
            unless you choose to share.
          </AppText>
        </View>
        <Button label="Continue with email" icon={Mail} fullWidth onPress={signUp} />
        <Button label="Continue with Google" variant="secondary" fullWidth onPress={signUp} />
        <Tappable onPress={later} accessibilityLabel="Maybe later" style={styles.later}>
          <AppText variant="link" color="primaryInk">
            Maybe later, keep it on this phone
          </AppText>
        </Tappable>
      </Sheet>
    </GateContext.Provider>
  );
}

export function useSignUpGate() {
  return useContext(GateContext);
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.xs, paddingBottom: spacing.xs },
  title: { fontSize: 24, lineHeight: 30 },
  later: { alignSelf: 'center', paddingVertical: spacing.sm },
});
