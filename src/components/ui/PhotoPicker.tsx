import { Image } from 'expo-image';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';

import { pickAndCompressPhoto } from '@/lib/photos';
import { colors, layout, radii, spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { ImagePlus, X } from './icons';
import { Tappable } from './Tappable';

const MAX_PHOTOS = 10;

/**
 * Horizontal strip of picked photos plus an "Add" tile. Asks for photo access only when the
 * tile is tapped, and shrinks each photo so it's kind to mobile data.
 */
export function PhotoPicker({
  photos,
  onChange,
}: {
  photos: string[];
  onChange: (photos: string[]) => void;
}) {
  const [state, setState] = useState<'idle' | 'busy' | 'denied' | 'error'>('idle');

  const add = async () => {
    setState('busy');
    const result = await pickAndCompressPhoto();
    if (result.status === 'picked') {
      onChange([...photos, result.uri].slice(0, MAX_PHOTOS));
      setState('idle');
    } else if (result.status === 'denied') setState('denied');
    else if (result.status === 'error') setState('error');
    else setState('idle');
  };

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {photos.map((uri, i) => (
          <View key={uri}>
            <Image source={{ uri }} style={styles.photo} contentFit="cover" />
            <Tappable
              onPress={() => onChange(photos.filter((p) => p !== uri))}
              accessibilityLabel={`Remove photo ${i + 1}`}
              visualSize={26}
              style={styles.remove}
            >
              <X size={14} color={colors.text} strokeWidth={2.2} />
            </Tappable>
          </View>
        ))}
        {photos.length < MAX_PHOTOS && (
          <Tappable
            onPress={add}
            accessibilityLabel="Add a photo"
            style={[styles.photo, styles.add]}
          >
            <ImagePlus size={26} color={colors.primaryInk} strokeWidth={layout.iconStroke} />
            <AppText variant="meta" color="primaryInk">
              {state === 'busy' ? 'Adding…' : photos.length ? 'Add more' : 'Add photos'}
            </AppText>
          </Tappable>
        )}
      </ScrollView>

      {state === 'denied' && (
        <Card tone="highlight" style={styles.notice}>
          <AppText variant="bodyStrong" color="deep">
            Photos are switched off for Little Places
          </AppText>
          <AppText variant="small" color="textSecondary">
            That’s fine — you can still finish without photos, or allow them in Settings.
          </AppText>
          <Button
            label="Open Settings"
            size="sm"
            variant="outline"
            onPress={() => Linking.openSettings()}
          />
        </Card>
      )}
      {state === 'error' && (
        <AppText variant="small" color="primaryInk">
          That photo didn’t load. Try another one?
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: { gap: spacing.xs },
  photo: { width: 104, height: 130, borderRadius: radii.card, backgroundColor: colors.surface },
  add: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderInput,
  },
  remove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notice: { gap: spacing.xs },
});
