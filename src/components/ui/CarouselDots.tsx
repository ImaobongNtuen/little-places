import { StyleSheet, View } from 'react-native';

import { colors, radii } from '@/theme';

/** Active = garnet pill, inactive = soft dots. */
export function CarouselDots({ count, index }: { count: number; index: number }) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${index + 1} of ${count}`}
      accessibilityRole="adjustable"
    >
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, i === index && styles.active]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: radii.pill, backgroundColor: colors.dotInactive },
  active: { width: 18, backgroundColor: colors.primaryInk },
});
