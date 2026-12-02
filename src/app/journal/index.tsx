import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  BackButton,
  Button,
  Card,
  Chip,
  EmptyState,
  Screen,
  ScreenHeader,
  TextField,
  Tappable,
  useToast,
} from '@/components/ui';
import { Lock } from '@/components/ui/icons';
import { promptForToday, useJournal } from '@/features/journal/JournalContext';
import { OutingTag } from '@/features/journal/OutingTag';
import { useMemories } from '@/features/memories/MemoriesContext';
import { friendlyDateTime } from '@/features/plan/dates';
import { colors, layout, spacing } from '@/theme';

/**
 * Always private. Never shared, never public. A note can be tagged to the outing (memory) it's
 * about; opened from a memory, that memory is already tagged.
 */
export default function JournalScreen() {
  const params = useLocalSearchParams<{ memoryId?: string }>();
  const { entries, addEntry } = useJournal();
  const { memories } = useMemories();
  const toast = useToast();
  const prompt = promptForToday();
  const [body, setBody] = useState('');
  const [memoryId, setMemoryId] = useState<string | null>(params.memoryId ?? null);
  // The tagged memory always shows first, even if it's older than the recent few.
  const tagOptions = [
    ...memories.filter((m) => m.id === memoryId),
    ...memories.filter((m) => m.id !== memoryId),
  ].slice(0, 6);

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="Journal" />}>
      <View style={styles.private}>
        <Lock size={14} color={colors.textSecondary} strokeWidth={layout.iconStroke} />
        <AppText variant="meta" color="textSecondary">
          Only you can ever see this.
        </AppText>
      </View>

      <Card tone="highlight" style={styles.prompt}>
        <AppText variant="label" color="primaryInk">
          Today’s prompt
        </AppText>
        <AppText variant="section" color="deep">
          {prompt}
        </AppText>
      </Card>

      <TextField
        placeholder="Write as much or as little as you like…"
        value={body}
        onChangeText={setBody}
        multiline
      />

      {memories.length > 0 && (
        <View style={styles.link}>
          <AppText variant="label">Which outing is this about? (optional)</AppText>
          <View style={styles.chips}>
            {tagOptions.map((m) => (
              <Chip
                key={m.id}
                label={m.title}
                selected={memoryId === m.id}
                onPress={() => setMemoryId(memoryId === m.id ? null : m.id)}
              />
            ))}
          </View>
        </View>
      )}

      <Button
        label="Save note"
        fullWidth
        disabled={!body.trim()}
        onPress={() => {
          addEntry({ body: body.trim(), prompt, memoryId });
          setBody('');
          setMemoryId(null);
          toast('Saved to your journal');
          if (params.memoryId) router.back();
        }}
      />

      <View style={styles.past}>
        <AppText variant="section">Past notes</AppText>
        {entries.length === 0 ? (
          <EmptyState
            title="A blank page, all yours"
            body="Your notes will collect here, just for you."
          />
        ) : (
          entries.map((e) => (
            <Tappable
              key={e.id}
              onPress={() => router.push(`/journal/${e.id}`)}
              accessibilityRole="link"
              accessibilityLabel={`Open note: ${e.body.slice(0, 60)}`}
            >
              <Card style={styles.entry}>
                <AppText variant="meta" color="textSecondary">
                  {friendlyDateTime(e.createdAt)}
                </AppText>
                <OutingTag memoryId={e.memoryId} />
                {e.prompt && (
                  <AppText variant="small" color="primaryInk">
                    {e.prompt}
                  </AppText>
                )}
                <AppText numberOfLines={4}>{e.body}</AppText>
              </Card>
            </Tappable>
          ))
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  private: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -spacing.md },
  prompt: { gap: 4 },
  link: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  past: { gap: spacing.sm },
  entry: { gap: 4 },
});
