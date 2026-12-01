import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Tappable } from '@/components/ui';
import { OnboardingChrome } from '@/features/onboarding/OnboardingChrome';
import { AREAS, usePrefs } from '@/features/onboarding/PrefsContext';
import { colors, radii, spacing } from '@/theme';

/** Optional, manual area choice. No GPS, no tracking. */
export default function AreaScreen() {
  const { prefs, updatePrefs } = usePrefs();
  const [area, setArea] = useState<string | null>(prefs.area);

  const finish = (chosen: string | null) => {
    updatePrefs({ area: chosen, onboarded: true });
    router.replace('/');
  };

  return (
    <OnboardingChrome
      step={2}
      title="Where do you usually hang out?"
      body="Optional. It helps us show things nearby. We never track your location."
      footer={
        <>
          <Button label="Start exploring" fullWidth onPress={() => finish(area)} />
          <Tappable
            onPress={() => finish(null)}
            accessibilityLabel="Skip and browse as a guest"
            hitSlop={10}
          >
            <AppText variant="link" color="primaryInk">
              Skip, I’ll browse as a guest
            </AppText>
          </Tappable>
        </>
      }
    >
      <Card padded={false}>
        {AREAS.map((a, i) => {
          const active = a === area;
          return (
            <Tappable
              key={a}
              onPress={() => setArea(active ? null : a)}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLabel={a}
              style={[styles.row, i > 0 && styles.divider, active && styles.rowActive]}
            >
              <AppText
                variant={active ? 'cardTitle' : 'body'}
                color={active ? 'garnetDeep' : 'text'}
              >
                {a}
              </AppText>
              <View style={[styles.radio, active && styles.radioOn]} />
            </Tappable>
          );
        })}
      </Card>
    </OnboardingChrome>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 50,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  rowActive: { backgroundColor: colors.peach },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.borderInput,
  },
  radioOn: { borderWidth: 7, borderColor: colors.primaryInk },
});
