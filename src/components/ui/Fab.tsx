import { StyleSheet, View } from 'react-native';

import { layout, shadows, spacing } from '@/theme';

import { Button } from './Button';
import { Plus, type LucideIcon } from './icons';
import { useTabBarBottom } from './TabBar';

type Props = {
  label: string;
  onPress?: () => void;
  icon?: LucideIcon;
  accessibilityHint?: string;
};

/** Garnet floating action pill, just above the tab bar on the right. */
export function Fab({ label, onPress, icon = Plus, accessibilityHint }: Props) {
  const tabBottom = useTabBarBottom();
  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom: tabBottom + layout.tabBarHeight + spacing.md }]}
    >
      <Button
        label={label}
        icon={icon}
        onPress={onPress}
        accessibilityHint={accessibilityHint}
        style={shadows.float}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', right: layout.screenPadding },
});
