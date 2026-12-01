import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { AppText, BackButton, Button, Screen, ScreenHeader, useToast } from '@/components/ui';
import { getActivity } from '@/data/seed/activities';
import { useThingsDone } from '@/features/done/ThingsDoneContext';
import { useMemories } from '@/features/memories/MemoriesContext';
import { MemoryForm, type MemoryDraft } from '@/features/memories/MemoryForm';

/** Logging an outing by hand. Photos → a memory; no photos → "Things done" on the profile. */
export default function NewMemoryScreen() {
  const { activityId, album } = useLocalSearchParams<{ activityId?: string; album?: string }>();
  const activity = activityId ? getActivity(activityId) : undefined;
  const { addMemory } = useMemories();
  const { addDone } = useThingsDone();
  const toast = useToast();
  const [draft, setDraft] = useState<MemoryDraft>({
    title: activity?.title ?? '',
    note: '',
    felt: null,
    isFavourite: false,
    shared: false,
    photoUris: [],
    people: [],
  });

  const named = draft.title.trim().length > 0;
  const hasPhotos = draft.photoUris.length > 0;

  return (
    <Screen
      withTabBar={false}
      header={<ScreenHeader left={<BackButton />} title="Log an outing" />}
    >
      <MemoryForm draft={draft} onChange={setDraft} />
      {!hasPhotos && named && (
        <AppText variant="small" color="textSecondary" align="center">
          No photos? We’ll keep it under “Things done” on your profile instead.
        </AppText>
      )}
      <Button
        label={
          !named ? 'Give it a name to save' : hasPhotos ? 'Save memory' : 'Save to Things done'
        }
        fullWidth
        disabled={!named}
        onPress={() => {
          if (hasPhotos) {
            addMemory({
              title: draft.title.trim(),
              note: draft.note.trim(),
              felt: draft.felt,
              photoUris: draft.photoUris,
              people: draft.people,
              activityId: activity?.id ?? null,
              album: album ?? null,
              isFavourite: draft.isFavourite,
              visibility: draft.shared ? 'public' : 'private',
            });
            toast(draft.shared ? 'Saved and shared to Explore' : 'Saved. Just for you.');
          } else {
            addDone({
              title: draft.title.trim(),
              activityIds: activity ? [activity.id] : [],
              people: draft.people,
              planId: null,
            });
            toast('Added to Things done');
          }
          router.back();
        }}
      />
    </Screen>
  );
}
