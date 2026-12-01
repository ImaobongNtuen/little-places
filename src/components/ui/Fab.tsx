import { StyleSheet, View } from 'react-native';

import { layout, spacing } from '@/theme';

import { Button } from './Button';
import { useTabBarBottom } from './TabBar';
import { Plus, type LucideIcon } from './icons';

type Props = {
  label: string;
  onPress?: () => void;
  icon?: LucideIcon;
  accessibilityHint?: string;
};

/** Garnet floating action pill, sitting just above the tab bar on the right. */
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
        variant="accent"
        shadow="lg"
        onPress={onPress}
        accessibilityHint={accessibilityHint}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', right: layout.screenPadding },
});
