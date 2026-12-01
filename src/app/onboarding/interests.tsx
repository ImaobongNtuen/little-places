import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Chip } from '@/components/ui';
import { OnboardingChrome } from '@/features/onboarding/OnboardingChrome';
import { INTERESTS, usePrefs } from '@/features/onboarding/PrefsContext';
import { spacing } from '@/theme';

export default function InterestsScreen() {
  const { prefs, updatePrefs } = usePrefs();
  const [picked, setPicked] = useState<string[]>(prefs.interests);

  const toggle = (i: string) =>
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  return (
    <OnboardingChrome
      step={1}
      title="What sounds fun?"
      body="Pick a few and we’ll tailor your ideas. You can change these any time."
      footer={
        <Button
          label={picked.length ? 'Continue' : 'Continue without picking'}
          fullWidth
          onPress={() => {
            updatePrefs({ interests: picked });
            router.push('/onboarding/area');
          }}
        />
      }
    >
      <View style={styles.grid}>
        {INTERESTS.map((i) => (
          <Chip key={i} label={i} selected={picked.includes(i)} onPress={() => toggle(i)} />
        ))}
      </View>
    </OnboardingChrome>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs + 2 },
});
