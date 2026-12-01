import { StyleSheet, View } from 'react-native';

import {
  AppText,
  Card,
  Chip,
  PeoplePicker,
  PhotoPicker,
  SwitchRow,
  Tappable,
  TextField,
} from '@/components/ui';
import { Star } from '@/components/ui/icons';
import { colors, spacing } from '@/theme';

export const FEELINGS = ['Happy', 'Calm', 'Proud', 'Brave', 'Cosy', 'Giddy', 'Grateful'];

export type MemoryDraft = {
  title: string;
  note: string;
  felt: string | null;
  isFavourite: boolean;
  shared: boolean;
  photoUris: string[];
  people: string[];
};

/** Photos + title + people + note + felt + favourite + Share to Explore (off by default). */
export function MemoryForm({
  draft,
  onChange,
}: {
  draft: MemoryDraft;
  onChange: (d: MemoryDraft) => void;
}) {
  const set = (patch: Partial<MemoryDraft>) => onChange({ ...draft, ...patch });

  return (
    <View style={styles.form}>
      <PhotoPicker photos={draft.photoUris} onChange={(photoUris) => set({ photoUris })} />

      <TextField
        label="What did you do?"
        placeholder="e.g. Sunset walk"
        value={draft.title}
        onChangeText={(title) => set({ title })}
      />

      <PeoplePicker
        people={draft.people}
        onChange={(people) => set({ people })}
        label="Who was there?"
      />

      <TextField
        label="A few words (optional)"
        placeholder="What made it good?"
        value={draft.note}
        onChangeText={(note) => set({ note })}
        multiline
      />

      <View style={styles.block}>
        <AppText variant="label">How did it feel?</AppText>
        <View style={styles.chips}>
          {FEELINGS.map((f) => (
            <Chip
              key={f}
              label={f}
              selected={draft.felt === f}
              onPress={() => set({ felt: draft.felt === f ? null : f })}
            />
          ))}
        </View>
      </View>

      <Card padded={false} style={styles.switches}>
        <Tappable
          onPress={() => set({ isFavourite: !draft.isFavourite })}
          accessibilityRole="switch"
          accessibilityState={{ checked: draft.isFavourite }}
          accessibilityLabel="Favourite"
          style={styles.favRow}
        >
          <Star
            size={20}
            color={draft.isFavourite ? colors.sparkleGold : colors.textSecondary}
            fill={draft.isFavourite ? colors.sparkleGold : 'none'}
            strokeWidth={1.7}
          />
          <AppText variant="bodyStrong" style={styles.flex}>
            Favourite
          </AppText>
          <AppText variant="meta" color="textSecondary">
            {draft.isFavourite ? 'Yes' : 'No'}
          </AppText>
        </Tappable>
        <View style={styles.divider} />
        <View style={styles.pad}>
          <SwitchRow
            label="Share to Explore"
            description="Off = only you can see it. You can change this any time."
            value={draft.shared}
            onValueChange={(shared) => set({ shared })}
          />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  block: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  switches: { overflow: 'hidden' },
  favRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.md,
  },
  flex: { flex: 1 },
  divider: { height: 1, backgroundColor: colors.border },
  pad: { paddingHorizontal: spacing.md },
});
