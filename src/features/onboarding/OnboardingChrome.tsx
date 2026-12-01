import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, BackButton, CarouselDots, Tappable } from '@/components/ui';
import { colors, layout, spacing } from '@/theme';

import { usePrefs } from './PrefsContext';

type Props = {
  step: number;
  title: string;
  body: string;
  children: ReactNode;
  footer: ReactNode;
};

/** Shared frame for onboarding steps 2–3: back, progress dots, Skip, title, footer. */
export function OnboardingChrome({ step, title, body, children, footer }: Props) {
  const insets = useSafeAreaInsets();
  const { updatePrefs } = usePrefs();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.top}>
        <BackButton />
        <CarouselDots count={3} index={step} />
        <Tappable
          onPress={() => {
            updatePrefs({ onboarded: true });
            router.replace('/');
          }}
          accessibilityLabel="Skip and browse as a guest"
          hitSlop={12}
          style={styles.skip}
        >
          <AppText variant="link" color="primaryInk">
            Skip
          </AppText>
        </Tappable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title" accessibilityRole="header">
          {title}
        </AppText>
        <AppText color="textSecondary">{body}</AppText>
        <View style={styles.children}>{children}</View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>{footer}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.xs,
  },
  skip: { width: 40, alignItems: 'flex-end' },
  content: { paddingHorizontal: layout.screenPadding, paddingTop: spacing.lg, gap: spacing.xs },
  children: { paddingTop: spacing.lg },
  footer: { paddingHorizontal: layout.screenPadding, gap: spacing.sm, alignItems: 'center' },
});
