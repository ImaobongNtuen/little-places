import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { borders, colors, fonts, layout, radii, spacing, stickerShadow } from '@/theme';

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

/** Floating sticker tab bar. Active tab = sky pill with ink border. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const bottom = useTabBarBottom();

  return (
    <View style={[styles.bar, stickerShadow('md'), { bottom }]} accessibilityRole="tablist">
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
            <View style={[styles.pill, focused && styles.pillActive]}>
              {options.tabBarIcon?.({ focused, color: colors.ink, size: 22 })}
              <AppText
                variant="small"
                color={focused ? 'ink' : 'stone'}
                style={focused && styles.labelActive}
                numberOfLines={1}
              >
                {label}
              </AppText>
            </View>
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
    paddingHorizontal: spacing.xs - 2,
    backgroundColor: colors.white,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.lg,
  },
  item: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pill: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 68,
    height: 54,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.sm,
    borderWidth: borders.width,
    borderColor: 'transparent',
    gap: 2,
  },
  pillActive: {
    backgroundColor: colors.sky,
    borderColor: borders.color,
  },
  labelActive: { fontFamily: fonts.body.bold },
});
