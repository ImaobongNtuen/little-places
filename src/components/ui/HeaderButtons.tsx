import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { colors, layout, radii, spacing } from '@/theme';

import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { IconButton } from './IconButton';
import { Bell, ChevronLeft, NotebookPen } from './icons';
import { Tappable } from './Tappable';

/** Profile photo, top-right on Home, Explore and Plan. Opens Profile (where My List lives). */
export function ProfileButton() {
  return (
    <Tappable
      onPress={() => router.push('/profile')}
      accessibilityLabel="Your profile"
      visualSize={40}
    >
      <Avatar size={40} />
    </Tappable>
  );
}

/** Bell with a red dot when there's something unread. */
export function BellButton({ unread = false }: { unread?: boolean }) {
  return (
    <IconButton
      icon={Bell}
      accessibilityLabel={unread ? 'Notifications, new activity' : 'Notifications'}
      onPress={() => router.push({ pathname: '/soon', params: { title: 'Notifications' } })}
    >
      {unread && <View style={styles.dot} />}
    </IconButton>
  );
}

/** Replaces the profile photo on Memories. */
export function JournalButton() {
  return (
    <Tappable
      onPress={() => router.push('/journal')}
      accessibilityLabel="Journal"
      visualSize={40}
      style={styles.journal}
    >
      <NotebookPen size={17} color={colors.garnet} strokeWidth={layout.iconStroke + 0.1} />
      <AppText variant="link" color="garnet">
        Journal
      </AppText>
    </Tappable>
  );
}

export function BackButton() {
  return (
    <IconButton icon={ChevronLeft} accessibilityLabel="Go back" onPress={() => router.back()} />
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 9,
    height: 9,
    borderRadius: radii.pill,
    backgroundColor: colors.notify,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  journal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: spacing.md - 2,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.garnet,
  },
});
