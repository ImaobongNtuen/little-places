import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

type Props = ViewProps & {
  tone?: 'white' | 'highlight';
  padded?: boolean;
};

/** White card with a hairline border and soft shadow; 'highlight' for highlight/challenge cards. */
export function Card({ tone = 'white', padded = true, style, ...rest }: Props) {
  return (
    <View
      style={[
        styles.card,
        tone === 'highlight' ? styles.highlight : shadows.card,
        padded && styles.padded,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
  },
  highlight: { backgroundColor: colors.highlight, borderColor: colors.highlightBorder },
  padded: { padding: spacing.md - 2 },
});
