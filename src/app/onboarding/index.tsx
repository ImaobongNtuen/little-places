import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, CarouselDots, LogoMark, Tappable } from '@/components/ui';
import { seedImages } from '@/data/seed/images';
import { colors, fonts, layout, radii, spacing } from '@/theme';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.xs }]}>
      <View style={styles.photoWrap}>
        <Image source={seedImages.picnic} style={styles.photo} contentFit="cover" />
        <View style={styles.badge}>
          <LogoMark size={20} simple />
          <AppText variant="cardTitle" color="garnetDeep" style={styles.badgeText}>
            Little Places
          </AppText>
        </View>
      </View>

      <View style={styles.copy}>
        <AppText variant="title" style={styles.title} accessibilityRole="header">
          A little more life, outside the usual.
        </AppText>
        <AppText color="textSecondary" style={styles.body}>
          Find small, doable things to do around Lagos, plan them, and keep the memories.
        </AppText>
      </View>

      <View style={[styles.actions, { paddingBottom: insets.bottom + spacing.lg }]}>
        <CarouselDots count={3} index={0} />
        <Button label="Let’s go" fullWidth onPress={() => router.push('/onboarding/interests')} />
        <Tappable
          onPress={() => router.push({ pathname: '/soon', params: { title: 'Log in' } })}
          accessibilityLabel="I already have an account"
          hitSlop={10}
        >
          <AppText variant="link" color="primaryInk">
            I already have an account
          </AppText>
        </Tappable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  photoWrap: { flex: 1, paddingHorizontal: layout.screenPadding },
  photo: { flex: 1, borderRadius: 24 },
  badge: {
    position: 'absolute',
    top: spacing.md,
    left: layout.screenPadding + spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
  },
  badgeText: { fontFamily: fonts.display.bold },
  copy: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.xs + 2 },
  title: { fontSize: 30, lineHeight: 36 },
  body: { fontSize: 15, lineHeight: 22 },
  actions: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    alignItems: 'center',
    gap: spacing.md - 2,
  },
});
