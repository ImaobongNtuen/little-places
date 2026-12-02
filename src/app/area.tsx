import { router } from 'expo-router';
import { useState } from 'react';

import { BackButton, Button, Screen, ScreenHeader, useToast } from '@/components/ui';
import { AreaPicker } from '@/features/onboarding/AreaPicker';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { resolvePlace, type Place } from '@/features/onboarding/place';

/** Change your area any time (travelling, moved, out for the day). */
export default function ChangeAreaScreen() {
  const { prefs, updatePrefs } = usePrefs();
  const toast = useToast();
  const [text, setText] = useState(prefs.area ?? '');
  const [located, setLocated] = useState<Place | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const place = await resolvePlace(text, located);
    updatePrefs({ area: place?.area ?? null, areaCoords: place?.coords ?? null });
    toast(place ? `You’re around ${place.area}` : 'Area cleared');
    router.back();
  };

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="Your area" />}>
      <AreaPicker text={text} onChangeText={setText} onLocated={setLocated} />
      <Button
        label={saving ? 'Saving…' : text.trim() ? 'Save' : 'Clear my area'}
        fullWidth
        disabled={saving || (!located && text.trim() === (prefs.area ?? ''))}
        onPress={save}
      />
    </Screen>
  );
}
