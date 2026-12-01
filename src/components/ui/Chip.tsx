import { StyleSheet, View } from 'react-native';

import { colors, layout, radii, spacing } from '@/theme';

import { AppText } from './AppText';
import { StickerPressable } from './StickerPressable';
import type { LucideIcon } from './icons';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: LucideIcon;
};

/** Selectable pill. Selected = sky with a hard shadow; unselected = flat white. */
export function Chip({ label, selected = false, onPress, icon: Icon }: Props) {
  return (
    <StickerPressable
      onPress={onPress}
      shadow="sm"
      radius={radii.pill}
      haptic
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      faceStyle={[styles.face, selected && styles.selected]}
    >
      <View style={styles.row}>
        {Icon && <Icon size={16} color={colors.ink} strokeWidth={2.25} />}
        <AppText variant={selected ? 'bodyStrong' : 'body'}>{label}</AppText>
      </View>
    </StickerPressable>
  );
}

const styles = StyleSheet.create({
  face: {
    minHeight: layout.minTouch,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.sky },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs + 2 },
});
