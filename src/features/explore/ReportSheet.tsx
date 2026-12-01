import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Sheet, Tappable } from '@/components/ui';
import { Ban, Check, Flag } from '@/components/ui/icons';
import { colors, layout, radii, spacing } from '@/theme';

const REASONS = [
  'It’s spam or misleading',
  'It’s hurtful or harassing',
  'It shows something unsafe',
  'It’s not appropriate',
  'Something else',
];

type Props = {
  visible: boolean;
  onClose: () => void;
  /** What's being reported, e.g. "post" or "comment". */
  subject: string;
  /** Omit for the official account (it can be reported, not blocked). */
  onBlock?: () => void;
  handle: string;
};

/** Report (with a reason) and block, available from the first social release. */
export function ReportSheet({ visible, onClose, subject, onBlock, handle }: Props) {
  const [reason, setReason] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const close = () => {
    onClose();
    setTimeout(() => {
      setReason(null);
      setSent(false);
    }, 300);
  };

  return (
    <Sheet visible={visible} onClose={close} accessibilityLabel={`Report this ${subject}`}>
      {sent ? (
        <View style={styles.done}>
          <View style={styles.doneIcon}>
            <Check size={26} color={colors.white} strokeWidth={2.6} />
          </View>
          <AppText variant="section" align="center">
            Thanks for telling us
          </AppText>
          <AppText color="textSecondary" align="center">
            We’ll take a look. You won’t see this {subject} again.
          </AppText>
          <Button label="Done" fullWidth onPress={close} />
        </View>
      ) : (
        <>
          <AppText variant="section">Report this {subject}</AppText>
          <AppText color="textSecondary">Your report is anonymous. What’s wrong with it?</AppText>
          <View style={styles.list}>
            {REASONS.map((r) => {
              const active = r === reason;
              return (
                <Tappable
                  key={r}
                  onPress={() => setReason(r)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  accessibilityLabel={r}
                  style={[styles.reason, active && styles.reasonActive]}
                >
                  <AppText variant={active ? 'bodyStrong' : 'body'}>{r}</AppText>
                  <View style={[styles.radio, active && styles.radioOn]} />
                </Tappable>
              );
            })}
          </View>
          <Button
            label="Send report"
            icon={Flag}
            fullWidth
            disabled={!reason}
            onPress={() => setSent(true)}
          />
          {onBlock && (
            <Button
              label={`Block @${handle}`}
              icon={Ban}
              variant="secondary"
              fullWidth
              onPress={() => {
                onBlock();
                close();
              }}
            />
          )}
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.xs },
  reason: {
    minHeight: layout.minTouch + 4,
    paddingHorizontal: spacing.md - 2,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reasonActive: { backgroundColor: colors.surface, borderColor: colors.soft },
  radio: {
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.borderInput,
  },
  radioOn: { borderWidth: 6, borderColor: colors.primaryInk },
  done: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm },
  doneIcon: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryInk,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
