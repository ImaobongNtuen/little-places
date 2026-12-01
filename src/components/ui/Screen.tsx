import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '@/theme';

import { AppText } from './AppText';
import { useTabBarClearance } from './TabBar';

type ScreenProps = {
  children: ReactNode;
  /** Header row rendered above the content (see ScreenHeader). */
  header?: ReactNode;
  /** Set false on pushed screens that have no tab bar. */
  withTabBar?: boolean;
  /** Overlays that float above the scroll content, e.g. a Fab. */
  overlay?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Standard screen: mist background, safe-area top, room for the floating tab bar. */
export function Screen({
  children,
  header,
  withTabBar = true,
  overlay,
  contentStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const tabClearance = useTabBarClearance();
  const bottom = withTabBar ? tabClearance : insets.bottom + spacing.xl;

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.xs }]}>
      {header}
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottom }, contentStyle]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      {overlay}
    </View>
  );
}

type ScreenHeaderProps = {
  title?: string;
  left?: ReactNode;
  right?: ReactNode;
};

export function ScreenHeader({ title, left, right }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {left}
        {title && (
          <AppText variant="h1" accessibilityRole="header">
            {title}
          </AppText>
        )}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mist },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    gap: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.xs,
    minHeight: 56,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1 },
});
