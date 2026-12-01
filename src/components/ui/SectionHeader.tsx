import { StyleSheet, View } from 'react-native';

import { colors, layout, spacing } from '@/theme';

import { AppText } from './AppText';
import type { LucideIcon } from './icons';
import { Sparkle } from './Sparkle';
import { Tappable } from './Tappable';

type Props = {
  title: string;
  /** Lucide icon, or omit for the garnet sparkle used by "Things to do" / "Little challenges". */
  icon?: LucideIcon;
  onSeeAll?: () => void;
};

/** [icon] Fraunces heading … "See all →" */
export function SectionHeader({ title, icon: Icon, onSeeAll }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        {Icon ? (
          <Icon size={18} color={colors.primaryInk} strokeWidth={layout.iconStroke + 0.1} />
        ) : (
          <Sparkle size={18} color="primaryInk" />
        )}
        <AppText variant="section" accessibilityRole="header">
          {title}
        </AppText>
      </View>
      {onSeeAll && (
        <Tappable
          onPress={onSeeAll}
          accessibilityRole="link"
          accessibilityLabel={`See all ${title}`}
          hitSlop={12}
        >
          <AppText variant="link" color="primaryInk">
            See all →
          </AppText>
        </Tappable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPadding,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
