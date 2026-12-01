import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { Chip, EmptyState, ProfileButton, Screen, ScreenHeader, SearchBar } from '@/components/ui';
import { layout, spacing } from '@/theme';

const FILTERS = ['For you', 'Nearby', 'Food', 'Move', 'Nights out', 'Creative'];

export default function ExploreScreen() {
  const [filter, setFilter] = useState('For you');

  return (
    <Screen header={<ScreenHeader title="Explore" right={<ProfileButton />} />}>
      <SearchBar placeholder="Search people and posts" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chips}
      >
        {FILTERS.map((f) => (
          <Chip key={f} label={f} selected={filter === f} onPress={() => setFilter(f)} />
        ))}
      </ScrollView>
      <EmptyState
        title="The feed is warming up"
        body="Soon you’ll see the little adventures people choose to share."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Let chips scroll edge to edge past the screen padding.
  chipScroll: { marginHorizontal: -layout.screenPadding },
  chips: { gap: spacing.xs, paddingHorizontal: layout.screenPadding },
});
