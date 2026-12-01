import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { EmptyState, Fab, IconButton, Screen, ScreenHeader, TextField } from '@/components/ui';
import { NotebookPen, Search, X } from '@/components/ui/icons';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { AlbumCard } from '@/features/memories/AlbumCard';
import { groupIntoAlbums } from '@/features/memories/albums';
import { EmptyMemories } from '@/features/memories/EmptyMemories';
import { useMemories } from '@/features/memories/MemoriesContext';
import { MemoryGrid } from '@/features/memories/MemoryGrid';
import { layout, spacing } from '@/theme';

export default function MemoriesScreen() {
  const { memories } = useMemories();
  const gate = useSignUpGate();
  const { width } = useWindowDimensions();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const albums = useMemo(() => groupIntoAlbums(memories), [memories]);
  const results = q
    ? memories.filter((m) =>
        [m.title, m.note, m.felt ?? '', m.album ?? ''].some((t) => t.toLowerCase().includes(q)),
      )
    : [];

  const logMemory = (album?: string) =>
    gate(() => router.push({ pathname: '/memories/new', params: album ? { album } : {} }));

  return (
    <Screen
      header={
        <ScreenHeader
          title="Memories"
          right={
            <View style={styles.headerIcons}>
              <IconButton
                icon={NotebookPen}
                accessibilityLabel="Journal (private notes)"
                onPress={() => router.push('/journal')}
              />
              <IconButton
                icon={searching ? X : Search}
                accessibilityLabel={searching ? 'Close search' : 'Search memories'}
                active={searching}
                onPress={() => {
                  setSearching((s) => !s);
                  setQuery('');
                }}
              />
            </View>
          }
        />
      }
      overlay={
        memories.length > 0 && <Fab round label="Log a memory" onPress={() => logMemory()} />
      }
      contentStyle={styles.content}
    >
      {searching && (
        <TextField
          placeholder="Search your memories"
          value={query}
          onChangeText={setQuery}
          autoFocus
          returnKeyType="search"
          accessibilityLabel="Search your memories"
        />
      )}

      {q ? (
        results.length === 0 ? (
          <EmptyState
            title={`Nothing matches “${query.trim()}”`}
            body="Try a different word, or clear the search."
          />
        ) : (
          <MemoryGrid memories={results} filters={false} />
        )
      ) : memories.length === 0 ? (
        <EmptyMemories onStart={() => logMemory()} />
      ) : (
        albums.map((album, i) => (
          <AlbumCard
            key={album.key}
            album={album}
            index={i}
            width={width - layout.screenPadding * 2}
            onPress={() => router.push(`/memories/album/${encodeURIComponent(album.key)}`)}
            onAdd={() => logMemory(album.key)}
          />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerIcons: { flexDirection: 'row', gap: spacing.xs },
  content: { gap: spacing.xxl },
});
