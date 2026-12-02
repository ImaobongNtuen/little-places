import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '@/theme';

/**
 * Space below scroll content on tab screens. The tab bar is docked (not floating), so the
 * screen already ends above it — this is just breathing room.
 */
export function useTabBarClearance() {
  return spacing.xl;
}

/**
 * Standard docked bottom navigation: white, hairline top border, icons only (the label is
 * still read out by screen readers). Active tab = deep blue icon, softly filled.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.xs) }]}
      accessibilityRole="tablist"
    >
      {state.routes.map((route, index) => {
        const descriptor = descriptors[route.key];
        if (!descriptor) return null;
        const { options } = descriptor;
        const focused = index === state.index;
        const label = options.title ?? route.name;

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            Haptics.selectionAsync().catch(() => {});
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={
              options.tabBarAccessibilityLabel ??
              `${label}, tab ${index + 1} of ${state.routes.length}`
            }
            style={styles.item}
          >
            {options.tabBarIcon?.({
              focused,
              color: focused ? colors.primaryInk : colors.textSecondary,
              size: 24,
            })}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderInput,
    paddingTop: spacing.xs - 2,
  },
  item: {
    flex: 1,
    minHeight: layout.minTouch + 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
