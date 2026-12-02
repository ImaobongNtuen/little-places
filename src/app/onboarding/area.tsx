import { router } from 'expo-router';
import { useState } from 'react';

import { AppText, Button, Tappable } from '@/components/ui';
import { AreaPicker } from '@/features/onboarding/AreaPicker';
import { OnboardingChrome } from '@/features/onboarding/OnboardingChrome';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { resolvePlace, type Place } from '@/features/onboarding/place';

/** Optional: type an area/city or use location once. No tracking. */
export default function AreaScreen() {
  const { prefs, updatePrefs } = usePrefs();
  const [text, setText] = useState(prefs.area ?? '');
  const [located, setLocated] = useState<Place | null>(null);
  const [saving, setSaving] = useState(false);

  const finish = async (skip: boolean) => {
    if (saving) return;
    setSaving(true);
    const place = skip ? null : await resolvePlace(text, located);
    updatePrefs({ area: place?.area ?? null, areaCoords: place?.coords ?? null, onboarded: true });
    router.replace('/');
  };

  return (
    <OnboardingChrome
      step={2}
      title="Where are you?"
      body="Optional. It helps us show things nearby, wherever you are."
      footer={
        <>
          <Button
            label={saving ? 'One sec…' : 'Start exploring'}
            fullWidth
            disabled={saving}
            onPress={() => finish(false)}
          />
          <Tappable
            onPress={() => finish(true)}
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
      <AreaPicker text={text} onChangeText={setText} onLocated={setLocated} />
    </OnboardingChrome>
  );
}
