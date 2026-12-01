import { StyleSheet } from 'react-native';

import { colors, layout, radii, shadows, spacing } from '@/theme';

import { AppText } from './AppText';
import { Search } from './icons';
import { Tappable } from './Tappable';

type Props = {
  placeholder?: string;
  onPress?: () => void;
};

/** Pill search bar. Opens the search screen on tap. */
export function SearchBar({ placeholder = 'Search activities, places and more', onPress }: Props) {
  return (
    <Tappable
      onPress={onPress}
      accessibilityRole="search"
      accessibilityLabel={placeholder}
      style={[styles.bar, shadows.tile]}
    >
      <Search size={18} color={colors.textSecondary} strokeWidth={layout.iconStroke + 0.1} />
      <AppText color="textSecondary" numberOfLines={1}>
        {placeholder}
      </AppText>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    height: 46,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderInput,
    backgroundColor: colors.white,
  },
});
