import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { colors, layout, radii, spacing } from '@/theme';

import { AppText } from './AppText';
import { StickerPressable } from './StickerPressable';
import { ChevronLeft, NotebookPen, User } from './icons';

/** Sky circle, top-right on Home, Explore and Plan. */
export function ProfileButton() {
  return (
    <StickerPressable
      onPress={() => router.push('/profile')}
      shadow="sm"
      radius={radii.pill}
      accessibilityLabel="Your profile"
      faceStyle={[styles.circle, { backgroundColor: colors.sky }]}
    >
      <User size={22} color={colors.ink} strokeWidth={2.25} />
    </StickerPressable>
  );
}

/** Sits in the profile slot on Memories. */
export function JournalButton() {
  return (
    <StickerPressable
      onPress={() => router.push('/journal')}
      shadow="sm"
      radius={radii.pill}
      accessibilityLabel="Journal"
      faceStyle={[styles.pill, { backgroundColor: colors.sky }]}
    >
      <View style={styles.row}>
        <NotebookPen size={18} color={colors.ink} strokeWidth={2.25} />
        <AppText variant="bodyStrong">Journal</AppText>
      </View>
    </StickerPressable>
  );
}

export function BackButton() {
  return (
    <StickerPressable
      onPress={() => router.back()}
      shadow="sm"
      radius={radii.pill}
      accessibilityLabel="Go back"
      faceStyle={styles.circle}
    >
      <ChevronLeft size={24} color={colors.ink} strokeWidth={2.25} />
    </StickerPressable>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: layout.minTouch,
    height: layout.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    minHeight: layout.minTouch,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
