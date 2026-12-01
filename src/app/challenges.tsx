import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText, BackButton, Card, Screen, ScreenHeader } from '@/components/ui';
import { challenges } from '@/data/seed/home';
import { seedImages } from '@/data/seed/images';
import { radii, spacing } from '@/theme';

/** "See all" for Little challenges. No scores or streaks — just ideas. */
export default function ChallengesScreen() {
  return (
    <Screen
      withTabBar={false}
      header={<ScreenHeader left={<BackButton />} title="Little challenges" />}
    >
      <AppText color="textSecondary">Small nudges, no pressure. Do one, do none.</AppText>
      {challenges.map((c) => (
        <Card key={c.id} tone="lilac" style={styles.card}>
          <Image source={seedImages[c.image]} style={styles.thumb} contentFit="cover" />
          <View style={styles.text}>
            <AppText variant="cardTitle" color="garnetDeep">
              {c.title}
            </AppText>
            <AppText variant="small" color="textSecondary">
              {c.subtitle}
            </AppText>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  thumb: { width: 56, height: 56, borderRadius: radii.sm },
  text: { flex: 1, gap: 2 },
});
