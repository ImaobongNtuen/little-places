import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, BackButton, Chip, EmptyState, Screen, TextField } from '@/components/ui';
import { activities } from '@/data/seed/activities';
import { ActivityRow } from '@/features/activities/ActivityRow';
import { layout, spacing } from '@/theme';

const SUGGESTIONS = ['picnic', 'sunset', 'brunch', 'free', 'games', 'art'];

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const results = useMemo(
    () =>
      q
        ? activities.filter(
            (a) =>
              a.status === 'published' &&
              [a.title, a.description, a.category, ...a.tags, a.budget].some((s) =>
                s.toLowerCase().includes(q),
              ),
          )
        : [],
    [q],
  );

  return (
    <Screen
      withTabBar={false}
      header={
        <View style={styles.header}>
          <BackButton />
          <View style={styles.field}>
            <TextField
              placeholder="Search activities, places and more"
              value={query}
              onChangeText={setQuery}
              autoFocus
              returnKeyType="search"
              accessibilityLabel="Search"
            />
          </View>
        </View>
      }
    >
      {!q ? (
        <View style={styles.block}>
          <AppText variant="cardTitle">Try searching for</AppText>
          <View style={styles.chips}>
            {SUGGESTIONS.map((s) => (
              <Chip key={s} label={s} onPress={() => setQuery(s)} />
            ))}
          </View>
        </View>
      ) : results.length === 0 ? (
        <EmptyState
          title={`No luck with “${query.trim()}”`}
          body="Try a simpler word, like “food”, “walk” or “art”."
        />
      ) : (
        <View>
          {results.map((a) => (
            <ActivityRow key={a.id} activity={a} onPress={() => router.push(`/activity/${a.id}`)} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.xs,
  },
  field: { flex: 1 },
  block: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
