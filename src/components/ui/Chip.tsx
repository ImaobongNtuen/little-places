import { StyleSheet } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { AppText } from './AppText';
import { Tappable } from './Tappable';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

/** Filter/answer chip. Selected = navy fill, white text. */
export function Chip({ label, selected = false, onPress }: Props) {
  return (
    <Tappable
      onPress={onPress}
      haptic
      visualSize={36}
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.selected]}
    >
      <AppText variant={selected ? 'bodyStrong' : 'body'} color={selected ? 'white' : 'text'}>
        {label}
      </AppText>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 36,
    paddingHorizontal: spacing.md - 2,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderInput,
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
});
