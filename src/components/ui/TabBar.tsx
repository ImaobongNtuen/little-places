import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, radii, shadows, spacing } from '@/theme';

import { AppText } from './AppText';

/** Distance from the screen bottom to the tab bar's bottom edge. */
export function useTabBarBottom() {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, layout.tabBarInset);
}

/** Bottom padding scroll content needs so nothing hides behind the floating tab bar. */
export function useTabBarClearance() {
  return useTabBarBottom() + layout.tabBarHeight + spacing.xl;
}

/**
 * Floating tab bar. Active: tinted garnet icon, bold garnet label, short underline.
 * Inactive: outline icon, dark label.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const bottom = useTabBarBottom();

  return (
    <View style={[styles.bar, shadows.float, { bottom }]} accessibilityRole="tablist">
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
              color: focused ? colors.primaryInk : colors.text,
              size: 24,
            })}
            <AppText
              variant={focused ? 'label' : 'meta'}
              color={focused ? 'primaryInk' : 'text'}
              numberOfLines={1}
            >
              {label}
            </AppText>
            <View style={[styles.underline, focused && styles.underlineActive]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: layout.tabBarInset,
    right: layout.tabBarInset,
    height: layout.tabBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xxs + 2,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.tabBar,
  },
  item: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingTop: 4,
  },
  underline: { width: 16, height: 3, borderRadius: radii.pill },
  underlineActive: { backgroundColor: colors.primaryInk },
});
