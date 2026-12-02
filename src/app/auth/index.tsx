import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  BackButton,
  Button,
  LogoMark,
  Screen,
  ScreenHeader,
  Tappable,
  TextField,
} from '@/components/ui';
import { Mail } from '@/components/ui/icons';
import { useAuth } from '@/features/auth/AuthContext';
import { colors, spacing } from '@/theme';

const RESEND_AFTER = 45;

/**
 * Sign up or log in — one flow. We email a short code (the email also has a link that
 * opens the app). New people then pick a name and @handle.
 */
export default function AuthScreen() {
  const { sendCode, verifyCode, configured } = useAuth();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

  const send = async () => {
    if (!emailOk || busy) return;
    setBusy(true);
    setError(null);
    const res = await sendCode(email);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setStep('code');
    setCode('');
    setWait(RESEND_AFTER);
  };

  const verify = async () => {
    if (code.trim().length < 6 || busy) return;
    setBusy(true);
    setError(null);
    const res = await verifyCode(email, code);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    router.replace('/auth/setup');
  };

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
      <View style={styles.head}>
        <LogoMark size={44} />
        <AppText variant="title" align="center">
          {step === 'email' ? 'Make it yours' : 'Check your email'}
        </AppText>
        <AppText color="textSecondary" align="center">
          {step === 'email'
            ? 'Sign up or log in with your email. No password to remember.'
            : `We sent a code to ${email.trim()}. You can also tap the link in that email.`}
        </AppText>
      </View>

      {!configured ? (
        <AppText color="textSecondary" align="center">
          Accounts aren’t switched on in this build yet.
        </AppText>
      ) : step === 'email' ? (
        <>
          <TextField
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setError(null);
            }}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            returnKeyType="send"
            onSubmitEditing={send}
            autoFocus
          />
          {error && <AppText style={styles.error}>{error}</AppText>}
          <Button
            label={busy ? 'Sending…' : 'Email me a code'}
            icon={Mail}
            fullWidth
            disabled={!emailOk || busy}
            onPress={send}
          />
          <AppText variant="small" color="textSecondary" align="center">
            Your lists, plans and memories stay private unless you choose to share.
          </AppText>
        </>
      ) : (
        <>
          <TextField
            label="Code from the email"
            placeholder="123456"
            value={code}
            onChangeText={(t) => {
              setCode(t.replace(/\D/g, '').slice(0, 8));
              setError(null);
            }}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            returnKeyType="done"
            onSubmitEditing={verify}
            autoFocus
          />
          {error && <AppText style={styles.error}>{error}</AppText>}
          <Button
            label={busy ? 'Checking…' : 'Continue'}
            fullWidth
            disabled={code.length < 6 || busy}
            onPress={verify}
          />
          <View style={styles.links}>
            <Tappable
              onPress={send}
              disabled={wait > 0 || busy}
              accessibilityLabel="Send a new code"
              hitSlop={8}
            >
              <AppText variant="link" color={wait > 0 ? 'textSecondary' : 'primaryInk'}>
                {wait > 0 ? `New code in ${wait}s` : 'Send a new code'}
              </AppText>
            </Tappable>
            <Tappable
              onPress={() => {
                setStep('email');
                setError(null);
              }}
              accessibilityLabel="Use a different email"
              hitSlop={8}
            >
              <AppText variant="link" color="primaryInk">
                Different email
              </AppText>
            </Tappable>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', gap: spacing.xs, paddingTop: spacing.md },
  error: { color: colors.notify },
  links: { flexDirection: 'row', justifyContent: 'space-between' },
});
