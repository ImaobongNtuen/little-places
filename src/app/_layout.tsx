import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@/components/ui';
import { AuthProvider } from '@/features/auth/AuthContext';
import { SignUpGateProvider } from '@/features/auth/SignUpGate';
import { ThingsDoneProvider } from '@/features/done/ThingsDoneContext';
import { JournalProvider } from '@/features/journal/JournalContext';
import { ListsProvider } from '@/features/lists/ListsContext';
import { MemoriesProvider } from '@/features/memories/MemoriesContext';
import { MyListProvider } from '@/features/my-list/MyListContext';
import { PrefsProvider, usePrefs } from '@/features/onboarding/PrefsContext';
import { PlansProvider } from '@/features/plan/PlansContext';
import { colors, fontAssets } from '@/theme';

// Keep the splash up until fonts and saved preferences are ready (module scope).
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const fontsReady = fontsLoaded || !!fontError;

  return (
    <SafeAreaProvider>
      <PrefsProvider>
        <MemoriesProvider>
          <ThingsDoneProvider>
            <PlansProvider>
              <ListsProvider>
                <MyListProvider>
                  <JournalProvider>
                    <ToastProvider>
                      <AuthProvider>
                        <SignUpGateProvider>
                          <StatusBar style="dark" />
                          {fontsReady && <AppStack />}
                        </SignUpGateProvider>
                      </AuthProvider>
                    </ToastProvider>
                  </JournalProvider>
                </MyListProvider>
              </ListsProvider>
            </PlansProvider>
          </ThingsDoneProvider>
        </MemoriesProvider>
      </PrefsProvider>
    </SafeAreaProvider>
  );
}

function AppStack() {
  const { loaded } = usePrefs();

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
