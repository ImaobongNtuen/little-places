import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip, EmptyState, Fab, JournalButton, Screen, ScreenHeader } from '@/components/ui';
import { Camera } from '@/components/ui/icons';
import { spacing } from '@/theme';

const FILTERS = ['All', 'Public', 'Private', 'Favourites'];

export default function MemoriesScreen() {
  const [filter, setFilter] = useState('All');

  return (
    <Screen
      header={<ScreenHeader title="Memories" right={<JournalButton />} />}
      overlay={<Fab label="Log a memory" icon={Camera} accessibilityHint="Coming soon" />}
    >
      <View style={styles.chips}>
        {FILTERS.map((f) => (
          <Chip key={f} label={f} selected={filter === f} onPress={() => setFilter(f)} />
        ))}
      </View>
      <EmptyState
        title="Your first little adventure is out there"
        body="When you do something fun, log it here. It stays private unless you choose to share."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
