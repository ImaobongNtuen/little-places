import { Image } from 'expo-image';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Chip, SwitchRow, Tappable, TextField } from '@/components/ui';
import { ImagePlus, Star, X } from '@/components/ui/icons';
import { pickAndCompressPhoto } from '@/lib/photos';
import { colors, layout, radii, spacing } from '@/theme';

export const FEELINGS = ['Happy', 'Calm', 'Proud', 'Brave', 'Cosy', 'Giddy', 'Grateful'];

export type MemoryDraft = {
  title: string;
  note: string;
  felt: string | null;
  isFavourite: boolean;
  shared: boolean;
  photoUri: string | null;
};

/** Photo + title + note + felt + favourite + Share to Explore (off by default). */
export function MemoryForm({
  draft,
  onChange,
}: {
  draft: MemoryDraft;
  onChange: (d: MemoryDraft) => void;
}) {
  const [photoState, setPhotoState] = useState<'idle' | 'busy' | 'denied' | 'error'>('idle');
  const set = (patch: Partial<MemoryDraft>) => onChange({ ...draft, ...patch });

  const addPhoto = async () => {
    setPhotoState('busy');
    const result = await pickAndCompressPhoto();
    if (result.status === 'picked') {
      set({ photoUri: result.uri });
      setPhotoState('idle');
    } else if (result.status === 'denied') setPhotoState('denied');
    else if (result.status === 'error') setPhotoState('error');
    else setPhotoState('idle');
  };

  return (
    <View style={styles.form}>
      {draft.photoUri ? (
        <View>
          <Image source={{ uri: draft.photoUri }} style={styles.photo} contentFit="cover" />
          <Tappable
            onPress={() => set({ photoUri: null })}
            accessibilityLabel="Remove photo"
            visualSize={34}
            style={styles.removePhoto}
          >
            <X size={16} color={colors.text} strokeWidth={2} />
          </Tappable>
        </View>
      ) : (
        <Tappable onPress={addPhoto} accessibilityLabel="Add a photo" style={styles.addPhoto}>
          <ImagePlus size={28} color={colors.primaryInk} strokeWidth={layout.iconStroke} />
          <AppText variant="cardTitle" color="primaryInk">
            {photoState === 'busy' ? 'Shrinking it for you…' : 'Add a photo'}
          </AppText>
          <AppText variant="meta" color="textSecondary">
            Optional. We make it smaller so it’s kind to your data.
          </AppText>
        </Tappable>
      )}

      {photoState === 'denied' && (
        <Card tone="lilac" style={styles.notice}>
          <AppText variant="bodyStrong" color="garnetDeep">
            Photos are switched off for Little Places
          </AppText>
          <AppText variant="small" color="textSecondary">
            That’s fine — you can still save the memory without one, or allow photos in Settings.
          </AppText>
          <Button
            label="Open Settings"
            size="sm"
            variant="outline"
            onPress={() => Linking.openSettings()}
          />
        </Card>
      )}
      {photoState === 'error' && (
        <AppText variant="small" color="primaryInk">
          That photo didn’t load. Try another one?
        </AppText>
      )}

      <TextField
        label="What did you do?"
        placeholder="e.g. Sunset walk with Tolu"
        value={draft.title}
        onChangeText={(title) => set({ title })}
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
  photo: { width: '100%', aspectRatio: 4 / 5, borderRadius: radii.card },
  removePhoto: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhoto: {
    height: 160,
    borderRadius: radii.card,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.blush,
    backgroundColor: colors.peach,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: spacing.lg,
  },
  notice: { gap: spacing.xs },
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
