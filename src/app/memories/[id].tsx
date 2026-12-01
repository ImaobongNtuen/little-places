import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  BackButton,
  Button,
  EmptyState,
  IconButton,
  Screen,
  ScreenHeader,
  Sheet,
  AppText,
  useToast,
} from '@/components/ui';
import { Trash2 } from '@/components/ui/icons';
import { useMemories } from '@/features/memories/MemoriesContext';
import { MemoryForm, type MemoryDraft } from '@/features/memories/MemoryForm';

/** View/edit a memory. Changes save as you go; "Share to Explore" is reversible. */
export default function MemoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getMemory, updateMemory, removeMemory } = useMemories();
  const memory = id ? getMemory(id) : undefined;
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [draft, setDraft] = useState<MemoryDraft | null>(
    memory
      ? {
          title: memory.title,
          note: memory.note,
          felt: memory.felt,
          isFavourite: memory.isFavourite,
          shared: memory.visibility === 'public',
          photoUris: memory.photoUris,
          people: memory.people,
        }
      : null,
  );

  useEffect(() => {
    if (!memory || !draft) return;
    updateMemory(memory.id, {
      title: draft.title.trim() || memory.title,
      note: draft.note,
      felt: draft.felt,
      isFavourite: draft.isFavourite,
      visibility: draft.shared ? 'public' : 'private',
      people: draft.people,
      // A memory always keeps at least one photo.
      ...(draft.photoUris.length ? { photoUris: draft.photoUris } : {}),
    });
    // Only react to edits, not to the memory object we just wrote.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  if (!memory || !draft) {
    return (
      <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
        <EmptyState
          title="That memory’s gone"
          body="It may have been deleted."
          actionLabel="Back to Memories"
          onAction={() => router.navigate('/memories')}
        />
      </Screen>
    );
  }

  return (
    <Screen
      withTabBar={false}
      header={
        <ScreenHeader
          left={<BackButton />}
          title="Memory"
          right={
            <IconButton
              icon={Trash2}
              accessibilityLabel="Delete memory"
              onPress={() => setConfirmOpen(true)}
            />
          }
        />
      }
    >
      <MemoryForm
        draft={draft}
        onChange={(d) => {
          if (d.shared !== draft.shared)
            toast(d.shared ? 'Shared to Explore' : 'Removed from Explore');
          setDraft(d);
        }}
      />
      <Sheet
        visible={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        accessibilityLabel="Delete this memory?"
      >
        <AppText variant="section">Delete this memory?</AppText>
        <AppText color="textSecondary">It’ll be gone for good, including from Explore.</AppText>
        <Button
          label="Delete it"
          icon={Trash2}
          fullWidth
          onPress={() => {
            removeMemory(memory.id);
            setConfirmOpen(false);
            router.back();
          }}
        />
        <Button
          label="Keep it"
          variant="secondary"
          fullWidth
          onPress={() => setConfirmOpen(false)}
        />
      </Sheet>
    </Screen>
  );
}
