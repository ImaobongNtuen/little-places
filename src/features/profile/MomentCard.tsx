import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { AppText, LogoMark, PeopleStack, Tappable } from '@/components/ui';
import { Check, Copy, Globe, NotebookPen, Plus, Star } from '@/components/ui/icons';
import type { DoneItem } from '@/features/done/ThingsDoneContext';
import type { Memory } from '@/features/memories/MemoriesContext';
import { memoryImage } from '@/features/memories/MemoryTile';
import { friendlyDateTime } from '@/features/plan/dates';
import { colors, fonts, radii, shadows, spacing } from '@/theme';

/** A memory or a thing done, shown side by side on the profile, newest first. */
export type Moment = { kind: 'memory'; memory: Memory } | { kind: 'done'; item: DoneItem };

export const momentDate = (m: Moment) =>
  m.kind === 'memory' ? m.memory.completedAt : m.item.doneAt;

type Props = { width: number; onPress: () => void };

/**
 * Photo card: full-bleed photo, soft fade, white title. "Shared" when it's on Explore; a notebook
 * mark when you've written private journal notes about it.
 */
export function MemoryMomentCard({
  memory,
  journaled = false,
  width,
  onPress,
}: Props & { memory: Memory; journaled?: boolean }) {
  const img = memoryImage(memory);
  const isPublic = memory.visibility === 'public';
  const photos = memory.photoUris.length;
  return (
    <Tappable
      onPress={onPress}
      accessibilityLabel={`${memory.title}, a memory${isPublic ? ', shared to Explore' : ''}`}
      style={[styles.card, shadows.card, { width, height: width * 1.3 }]}
    >
      {img ? (
        <Image source={img} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      ) : (
        <View style={styles.placeholder}>
          <LogoMark size={34} />
        </View>
      )}
      <LinearGradient colors={['rgba(13,22,36,0)', 'rgba(13,22,36,0.7)']} style={styles.fade} />

      <View style={styles.topRow}>
        {isPublic ? (
          <View style={styles.pill}>
            <Globe size={12} color={colors.deep} strokeWidth={2} />
            <AppText variant="label" color="deep">
              Shared
            </AppText>
          </View>
        ) : (
          <View />
        )}
        <View style={styles.topIcons}>
          {memory.isFavourite && (
            <Star
              size={16}
              color={colors.sparkleGold}
              fill={colors.sparkleGold}
              strokeWidth={1.6}
            />
          )}
          {journaled && <NotebookPen size={16} color={colors.white} strokeWidth={2.2} />}
          {photos > 1 && <Copy size={16} color={colors.white} strokeWidth={2.2} />}
        </View>
      </View>

      <View style={styles.bottom}>
        <AppText variant="cardTitle" color="white" numberOfLines={2}>
          {memory.title}
        </AppText>
        <View style={styles.metaRow}>
          <AppText variant="meta" color="white" numberOfLines={1} style={styles.flex}>
            {friendlyDateTime(memory.completedAt)}
          </AppText>
          <PeopleStack people={memory.people} size={22} />
        </View>
      </View>
    </Tappable>
  );
}

/** A thing done without photos: a soft card with the same gold tick as the Home calendar. */
export function DoneMomentCard({ item, width, onPress }: Props & { item: DoneItem }) {
  return (
    <Tappable
      onPress={onPress}
      accessibilityLabel={`${item.title}, done${item.people.length ? ` with ${item.people.join(', ')}` : ''}`}
      style={[styles.card, styles.done, { width, height: width * 1.3 }]}
    >
      <View style={styles.tick}>
        <Check size={18} color={colors.white} strokeWidth={3} />
      </View>
      <View style={styles.flex} />
      <AppText variant="label" color="primaryInk">
        Done
      </AppText>
      <AppText style={styles.doneTitle} numberOfLines={3}>
        {item.title}
      </AppText>
      <View style={styles.metaRow}>
        <AppText variant="meta" color="textSecondary" numberOfLines={1} style={styles.flex}>
          {friendlyDateTime(item.doneAt)}
        </AppText>
        <PeopleStack people={item.people} size={22} />
      </View>
    </Tappable>
  );
}

/** Dashed "add" tile that starts the grid. */
export function AddMomentCard({ width, onPress }: Props) {
  return (
    <Tappable
      onPress={onPress}
      accessibilityLabel="Log a memory"
      style={[styles.card, styles.add, { width, height: width * 1.3 }]}
    >
      <View style={styles.addIcon}>
        <Plus size={22} color={colors.white} strokeWidth={2.4} />
      </View>
      <AppText variant="cardTitle" color="primaryInk" align="center">
        Log a memory
      </AppText>
      <AppText variant="meta" color="textSecondary" align="center">
        Photos make it a memory. No photos? It goes here as done.
      </AppText>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radii.xl, overflow: 'hidden', backgroundColor: colors.surface },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%' },
  topRow: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
    right: spacing.xs,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topIcons: { flexDirection: 'row', gap: 6, paddingRight: 4 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
  },
  bottom: { position: 'absolute', left: spacing.sm, right: spacing.sm, bottom: spacing.sm, gap: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: 24 },
  flex: { flex: 1 },
  done: { backgroundColor: colors.soft, padding: spacing.sm, gap: 4 },
  tick: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.sparkleGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTitle: {
    fontFamily: fonts.display.bold,
    fontSize: 18,
    lineHeight: 22,
    color: colors.deep,
  },
  add: {
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderInput,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  addIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
