import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  BackButton,
  Button,
  EmptyState,
  IconButton,
  Screen,
  ScreenHeader,
  Sheet,
  useToast,
} from '@/components/ui';
import { Lock, Trash2 } from '@/components/ui/icons';
import { useJournal } from '@/features/journal/JournalContext';
import { OutingTag } from '@/features/journal/OutingTag';
import { friendlyDateTime } from '@/features/plan/dates';
import { colors, layout } from '@/theme';

/** One private journal note, opened. You can delete it (after a quick confirm). */
export default function JournalNoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries, removeEntry } = useJournal();
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const note = entries.find((e) => e.id === id);

  if (!note) {
    return (
      <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
        <EmptyState
          title="This note’s gone"
          body="It may have been deleted."
          actionLabel="Back to your journal"
          onAction={() => router.replace('/journal')}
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
          title="Note"
          right={
            <IconButton
              icon={Trash2}
              accessibilityLabel="Delete this note"
              onPress={() => setConfirmOpen(true)}
            />
          }
        />
      }
    >
      <View style={styles.meta}>
        <AppText variant="meta" color="textSecondary">
          {friendlyDateTime(note.createdAt)}
        </AppText>
        <View style={styles.private}>
          <Lock size={12} color={colors.textSecondary} strokeWidth={layout.iconStroke} />
          <AppText variant="meta" color="textSecondary">
            Only you
          </AppText>
        </View>
      </View>
      <OutingTag memoryId={note.memoryId} />
      {note.prompt && (
        <AppText variant="section" color="deep">
          {note.prompt}
        </AppText>
      )}
      <AppText selectable>{note.body}</AppText>

      <Sheet
        visible={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        accessibilityLabel="Delete this note?"
      >
        <AppText variant="section">Delete this note?</AppText>
        <AppText color="textSecondary">It’ll be gone for good. This can’t be undone.</AppText>
        <Button
          label="Delete note"
          icon={Trash2}
          fullWidth
          onPress={() => {
            removeEntry(note.id);
            setConfirmOpen(false);
            toast('Note deleted');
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
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  private: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
