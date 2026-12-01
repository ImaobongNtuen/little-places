import { Tabs } from 'expo-router/tabs';

import { CalendarHeart, Compass, House, Images } from '@/components/ui/icons';
import { TabBar } from '@/components/ui';
import { colors } from '@/theme';

const iconProps = { size: 22, color: colors.ink, strokeWidth: 2.25 };

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.mist },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', tabBarIcon: () => <House {...iconProps} /> }}
      />
      <Tabs.Screen
        name="explore"
        options={{ title: 'Explore', tabBarIcon: () => <Compass {...iconProps} /> }}
      />
      <Tabs.Screen
        name="plan"
        options={{ title: 'Plan', tabBarIcon: () => <CalendarHeart {...iconProps} /> }}
      />
      <Tabs.Screen
        name="memories"
        options={{ title: 'Memories', tabBarIcon: () => <Images {...iconProps} /> }}
      />
    </Tabs>
  );
}
