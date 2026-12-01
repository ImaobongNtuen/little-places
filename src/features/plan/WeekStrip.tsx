import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText, Tappable } from '@/components/ui';
import { colors, layout, radii, spacing } from '@/theme';

import { nextDays, toISODate, weekdayShort } from './dates';

type Props = {
  selected: string | null;
  onSelect: (iso: string) => void;
  /** Dates that have a plan get a small dot. */
  marked?: string[];
  days?: number;
};

/** Horizontal strip of upcoming days. Selected day = navy. */
export function WeekStrip({ selected, onSelect, marked = [], days = 14 }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {nextDays(days).map((d) => {
        const iso = toISODate(d);
        const active = iso === selected;
        return (
          <Tappable
            key={iso}
            onPress={() => onSelect(iso)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${weekdayShort(d)} ${d.getDate()}`}
            style={[styles.day, active && styles.dayActive]}
          >
            <AppText variant="meta" color={active ? 'white' : 'textSecondary'}>
              {weekdayShort(d)}
            </AppText>
            <AppText variant="cardTitle" color={active ? 'white' : 'text'}>
              {d.getDate()}
            </AppText>
            <View
              style={[
                styles.dot,
                marked.includes(iso) && {
                  backgroundColor: active ? colors.white : colors.accent,
                },
              ]}
            />
          </Tappable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { marginHorizontal: -layout.screenPadding },
  row: { gap: spacing.xs, paddingHorizontal: layout.screenPadding },
  day: {
    width: 52,
    height: 72,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  dot: { width: 5, height: 5, borderRadius: radii.pill },
});
