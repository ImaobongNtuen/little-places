import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '@/theme';

import { AppText } from './AppText';
import { TitleSparkles } from './Sparkle';
import { useTabBarClearance } from './TabBar';

type ScreenProps = {
  children: ReactNode;
  /** Header row rendered above the scroll content (see ScreenHeader). */
  header?: ReactNode;
  /** Set false on pushed screens that have no tab bar. */
  withTabBar?: boolean;
  /** Content padding; set false when sections manage their own (e.g. edge-to-edge carousels). */
  padded?: boolean;
  /** Overlays that float above the scroll content, e.g. a Fab. */
  overlay?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Standard screen: white background, safe-area top, room for the floating tab bar. */
export function Screen({
  children,
  header,
  withTabBar = true,
  padded = true,
  overlay,
  contentStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const tabClearance = useTabBarClearance();
  const bottom = withTabBar ? tabClearance : insets.bottom + spacing.xl;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {header}
      <ScrollView
        contentContainerStyle={[padded && styles.padded, { paddingBottom: bottom }, contentStyle]}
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
  sparkles?: boolean;
};

/** Fraunces page title on the left, profile/journal button on the right. */
export function ScreenHeader({ title, left, right, sparkles = false }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {left}
        {title && (
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
        )}
        {sparkles && <TitleSparkles />}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  padded: { paddingHorizontal: layout.screenPadding, paddingTop: spacing.sm, gap: spacing.xl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
    minHeight: 56,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1 },
});
