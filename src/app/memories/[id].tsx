import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  BackButton,
  Button,
  EmptyState,
  IconButton,
  Screen,
  ScreenHeader,
  Sheet,
  AppText,
  Card,
  Tappable,
  useToast,
} from '@/components/ui';
import { Lock, NotebookPen, Trash2 } from '@/components/ui/icons';
import { useJournal } from '@/features/journal/JournalContext';
import { friendlyDateTime } from '@/features/plan/dates';
import { useMemories } from '@/features/memories/MemoriesContext';
import { MemoryForm, type MemoryDraft } from '@/features/memories/MemoryForm';
import { colors, layout, spacing } from '@/theme';

/** View/edit a memory. Changes save as you go; "Share to Explore" is reversible. */
export default function MemoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getMemory, updateMemory, removeMemory } = useMemories();
  const memory = id ? getMemory(id) : undefined;
  const { entries } = useJournal();
  const notes = entries.filter((e) => e.memoryId === id);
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
          onAction={() => router.navigate('/profile')}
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
          if (d.photoUris.length === 0) {
            toast('A memory keeps at least one photo');
            setDraft({ ...d, photoUris: draft.photoUris });
            return;
          }
          setDraft(d);
        }}
      />
      <View style={styles.journal}>
        <View style={styles.journalHead}>
          <AppText variant="section" style={styles.flex}>
            Private journal
          </AppText>
          <Lock size={14} color={colors.textSecondary} strokeWidth={layout.iconStroke} />
          <AppText variant="meta" color="textSecondary">
            Only you
          </AppText>
        </View>
        {notes.map((e) => (
          <Tappable
            key={e.id}
            onPress={() => router.push(`/journal/${e.id}`)}
            accessibilityRole="link"
            accessibilityLabel={`Open note: ${e.body.slice(0, 60)}`}
          >
            <Card style={styles.note}>
              <AppText variant="meta" color="textSecondary">
                {friendlyDateTime(e.createdAt)}
              </AppText>
              <AppText numberOfLines={4}>{e.body}</AppText>
            </Card>
          </Tappable>
        ))}
        <Button
          label={notes.length ? 'Add another note' : 'Write about this outing'}
          icon={NotebookPen}
          variant="secondary"
          fullWidth
          onPress={() => router.push({ pathname: '/journal', params: { memoryId: memory.id } })}
        />
      </View>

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

const styles = StyleSheet.create({
  journal: { gap: spacing.sm },
  journalHead: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  flex: { flex: 1 },
  note: { gap: 4 },
});
