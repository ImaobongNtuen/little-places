import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';

import { TabBar } from '@/components/ui';
import { Compass, House, Images, MapIcon, User, type LucideIcon } from '@/components/ui/icons';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { colors } from '@/theme';

/** Active icons are navy with a soft fill and a slightly heavier stroke. */
function tabIcon(Icon: LucideIcon) {
  function TabIcon({ focused }: { focused: boolean }) {
    return (
      <Icon
        size={24}
        color={focused ? colors.primary : colors.textSecondary}
        fill={focused ? colors.primary : 'none'}
        fillOpacity={focused ? 0.12 : 0}
        strokeWidth={focused ? 2.1 : 1.7}
      />
    );
  }
  return TabIcon;
}

export default function TabsLayout() {
  const { prefs } = usePrefs();
  // First launch → onboarding (welcome → interests → optional area → browse as guest).
  if (!prefs.onboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon(House) }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', tabBarIcon: tabIcon(Compass) }} />
      <Tabs.Screen name="plan" options={{ title: 'Plan', tabBarIcon: tabIcon(MapIcon) }} />
      <Tabs.Screen name="memories" options={{ title: 'Memories', tabBarIcon: tabIcon(Images) }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: tabIcon(User) }} />
    </Tabs>
  );
}
