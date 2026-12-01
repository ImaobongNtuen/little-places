import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BackButton, Button, Screen, ScreenHeader, useToast } from '@/components/ui';
import { getActivity } from '@/data/seed/activities';
import { useMemories } from '@/features/memories/MemoriesContext';
import { MemoryForm, type MemoryDraft } from '@/features/memories/MemoryForm';

export default function NewMemoryScreen() {
  const { activityId, album } = useLocalSearchParams<{ activityId?: string; album?: string }>();
  const activity = activityId ? getActivity(activityId) : undefined;
  const { addMemory } = useMemories();
  const toast = useToast();
  const [draft, setDraft] = useState<MemoryDraft>({
    title: activity?.title ?? '',
    note: '',
    felt: null,
    isFavourite: false,
    shared: false,
    photoUri: null,
  });

  const canSave = draft.title.trim().length > 0;

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="Log a memory" />}>
      <MemoryForm draft={draft} onChange={setDraft} />
      <Button
        label={canSave ? 'Save memory' : 'Give it a name to save'}
        fullWidth
        disabled={!canSave}
        onPress={() => {
          addMemory({
            title: draft.title.trim(),
            note: draft.note.trim(),
            felt: draft.felt,
            photoUri: draft.photoUri,
            activityId: activity?.id ?? null,
            album: album ?? null,
            isFavourite: draft.isFavourite,
            visibility: draft.shared ? 'public' : 'private',
          });
          toast(draft.shared ? 'Saved and shared to Explore' : 'Saved. Just for you.');
          router.back();
        }}
      />
    </Screen>
  );
}
