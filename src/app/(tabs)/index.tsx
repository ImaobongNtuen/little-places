import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Dices } from '@/components/ui/icons';
import {
  AppText,
  Button,
  Card,
  Chip,
  CloudCircle,
  EmptyState,
  Logo,
  ProfileButton,
  Screen,
  ScreenHeader,
  Sparkle,
  StickerLabel,
} from '@/components/ui';
import { spacing } from '@/theme';

// Placeholder moods; the real list arrives with the seed data in M2.
const MOODS = ['Chill', 'Social', 'Adventurous', 'Creative', 'Romantic', 'Active'];

export default function HomeScreen() {
  const [mood, setMood] = useState<string | null>(null);
  const [spun, setSpun] = useState(false);

  return (
    <Screen header={<ScreenHeader left={<Logo />} right={<ProfileButton />} />}>
      <View style={styles.greeting}>
        <AppText variant="h3" color="stone">
          Hey you,
        </AppText>
        <AppText variant="h1">what are we up to today?</AppText>
      </View>

      <View>
        <CloudCircle size={140} style={styles.heroCloud} />
        <Card tone="sky" shadow="lg" style={styles.hero}>
          <Sparkle size={22} style={styles.heroSparkleBig} />
          <Sparkle size={12} style={styles.heroSparkleSmall} />
          <StickerLabel text="On a whim" tilt={-3} />
          <AppText variant="h2" style={styles.heroTitle}>
            Bored? Let fate pick for you.
          </AppText>
          <Button
            label={spun ? 'Spin again' : 'Spin the wheel'}
            icon={Dices}
            variant="dark"
            onPress={() => setSpun(true)}
          />
          {spun && (
            <AppText variant="small" style={styles.heroNote}>
              The wheel’s still being built. Back very soon!
            </AppText>
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <AppText variant="h3">What’s the mood?</AppText>
        <View style={styles.chips}>
          {MOODS.map((m) => (
            <Chip
              key={m}
              label={m}
              selected={mood === m}
              onPress={() => setMood(mood === m ? null : m)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="h3">Your stash</AppText>
        <Card shadow="sm" padded={false}>
          <EmptyState
            title="Nothing stashed yet"
            body="Tap the heart on anything that looks fun and it'll wait for you here."
          />
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  greeting: { gap: 2 },
  hero: { gap: spacing.md, overflow: 'visible' },
  heroCloud: { position: 'absolute', top: -30, right: -36 },
  heroTitle: { maxWidth: 260 },
  heroSparkleBig: { position: 'absolute', top: 18, right: 22 },
  heroSparkleSmall: { position: 'absolute', top: 48, right: 52 },
  heroNote: { marginTop: -spacing.xs },
  section: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
