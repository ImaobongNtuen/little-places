import { StyleSheet, View } from 'react-native';

import { AppText, Tappable } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

/**
 * Sticky-note tones: a soft tint of one of our colours, with the folded corner in the full colour.
 * (Tints are the existing tokens at low opacity, not new colours.)
 */
const TONES = [
  { bg: colors.surface, fold: colors.dotInactive },
  { bg: `${colors.sparkleCoral}33`, fold: colors.sparkleCoral },
  { bg: `${colors.accent}2E`, fold: colors.accent },
  { bg: `${colors.sparkleGold}40`, fold: colors.sparkleGold },
] as const;

const FOLD = 22;

/** A private journal note drawn as a sticky note: small label, bold title, a few lines of text. */
export function NoteCard({
  label,
  title,
  body,
  tone,
  width,
  onPress,
}: {
  label: string;
  title: string;
  body: string;
  tone: number;
  width: number;
  onPress: () => void;
}) {
  const t = TONES[tone % TONES.length] ?? TONES[0];
  return (
    <Tappable
      onPress={onPress}
      accessibilityLabel={`${title}. ${body}`}
      style={[styles.note, { width, backgroundColor: t.bg }]}
    >
      <AppText variant="meta" color="textSecondary" numberOfLines={1}>
        {label}
      </AppText>
      <AppText variant="cardTitle" numberOfLines={2}>
        {title}
      </AppText>
      <AppText variant="small" numberOfLines={5} style={styles.body}>
        {body}
      </AppText>
      <View style={[styles.fold, { borderRightColor: t.fold }]} />
    </Tappable>
  );
}

const styles = StyleSheet.create({
  note: {
    minHeight: 168,
    borderRadius: radii.card,
    padding: spacing.sm,
    paddingBottom: spacing.lg,
    gap: 4,
    overflow: 'hidden',
  },
  body: { color: colors.text },
  fold: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderTopWidth: FOLD,
    borderRightWidth: FOLD,
    borderTopColor: 'transparent',
  },
});
