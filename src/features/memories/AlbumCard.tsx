import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText, IconButton, LogoMark, Tappable } from '@/components/ui';
import { Plus } from '@/components/ui/icons';
import { dateRange } from '@/features/plan/dates';
import { colors, shadows, spacing } from '@/theme';

import { sharingLabel, type Album } from './albums';
import { memoryImage } from './MemoryTile';

const TONES = [
  { bg: colors.soft, tint: 'rgba(220,234,247,0.55)' },
  { bg: colors.highlight, tint: 'rgba(238,243,249,0.55)' },
  { bg: colors.surface, tint: 'rgba(242,246,250,0.55)' },
] as const;

const TILTS = ['-4deg', '3deg', '-2deg', '4deg'];

type Props = {
  album: Album;
  index: number;
  width: number;
  onPress: () => void;
  onAdd: () => void;
};

/**
 * Album card: fanned photos on top, a soft blurred band below with a + button,
 * then a centred title and date. No counts — just dates and sharing.
 */
export function AlbumCard({ album, index, width, onPress, onAdd }: Props) {
  const tone = TONES[index % TONES.length]!;
  const photos = album.memories
    .map(memoryImage)
    .filter((p) => p !== null)
    .slice(0, 4);
  const thumbW = (width - 24) / 3.1;
  const cover = photos[0];

  return (
    <View style={styles.wrap}>
      <Tappable
        onPress={onPress}
        accessibilityLabel={`${album.title} album, ${dateRange(album.start, album.end)}`}
        style={[styles.card, shadows.card, { width, backgroundColor: tone.bg }]}
      >
        <View style={styles.fan}>
          {photos.length === 0 ? (
            <View style={[styles.thumb, styles.empty, { width: thumbW }]}>
              <LogoMark size={32} />
            </View>
          ) : (
            photos.map((src, i) => (
              <Image
                key={i}
                source={src}
                contentFit="cover"
                style={[
                  styles.thumb,
                  {
                    width: thumbW,
                    marginLeft: i === 0 ? 0 : -14,
                    transform: [{ rotate: TILTS[i]! }],
                  },
                ]}
              />
            ))
          )}
        </View>

        <View style={styles.band}>
          {cover ? (
            <Image
              source={cover}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              blurRadius={24}
            />
          ) : null}
          <View style={[StyleSheet.absoluteFill, { backgroundColor: tone.tint }]} />
          <IconButton
            icon={Plus}
            appearance="float"
            accessibilityLabel={`Add a memory to ${album.title}`}
            onPress={onAdd}
            style={styles.add}
          />
        </View>
      </Tappable>

      <AppText variant="section" align="center" style={styles.title}>
        {album.title}
      </AppText>
      <AppText variant="small" color="textSecondary" align="center">
        {dateRange(album.start, album.end)} · {sharingLabel[album.sharing]}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 2 },
  card: { height: 172, borderRadius: 28, overflow: 'hidden', padding: 6 },
  fan: { flexDirection: 'row', paddingTop: 8, paddingHorizontal: 6 },
  thumb: {
    height: 118,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.white,
    backgroundColor: colors.surface,
  },
  empty: { alignItems: 'center', justifyContent: 'center' },
  band: {
    position: 'absolute',
    left: 6,
    right: 6,
    bottom: 6,
    height: 82,
    borderRadius: 24,
    overflow: 'hidden',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  add: { position: 'absolute', right: spacing.md },
  title: { marginTop: spacing.md - 2 },
});
