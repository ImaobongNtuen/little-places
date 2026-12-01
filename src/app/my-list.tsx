import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  BackButton,
  Card,
  EmptyState,
  Screen,
  ScreenHeader,
  Tappable,
} from '@/components/ui';
import { Check } from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import { budgetLabels, timeLabels } from '@/data/seed/types';
import { useMyList } from '@/features/my-list/MyListContext';
import { colors, radii, spacing } from '@/theme';

/** My List lives inside Profile. Ticking is per activity only — no counters or progress. */
export default function MyListScreen() {
  const { listIds, doneIds, toggleDone } = useMyList();
  const items = listIds.map(getActivity).filter((a) => a !== undefined);

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="My List" />}>
      {items.length === 0 ? (
        <EmptyState
          title="Your list is empty"
          body="Tap “Add to my list” on anything that looks fun and it’ll wait for you here."
          actionLabel="Find something"
          onAction={() => router.navigate('/')}
        />
      ) : (
        <Card padded={false}>
          {items.map((a, i) => {
            const done = doneIds.has(a.id);
            return (
              <View key={a.id}>
                {i > 0 && <View style={styles.divider} />}
                <View style={styles.row}>
                  <Image source={seedImages[a.image]} style={styles.thumb} contentFit="cover" />
                  <View style={styles.text}>
                    <AppText variant="cardTitle" numberOfLines={2}>
                      {a.title}
                    </AppText>
                    <AppText variant="meta" color="textSecondary">
                      {timeLabels[a.timeBucket]} · {budgetLabels[a.budget]}
                    </AppText>
                  </View>
                  <Tappable
                    onPress={() => toggleDone(a.id)}
                    visualSize={30}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: done }}
                    accessibilityLabel={`Mark ${a.title} as done`}
                    style={[styles.tick, done && styles.tickDone]}
                  >
                    {done && <Check size={16} color={colors.white} strokeWidth={2.6} />}
                  </Tappable>
                </View>
              </View>
            );
          })}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm },
  thumb: { width: 56, height: 56, borderRadius: radii.sm },
  text: { flex: 1, gap: 2 },
  tick: {
    width: 30,
    height: 30,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.borderInput,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickDone: { backgroundColor: colors.garnet, borderColor: colors.garnet },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: 80 },
});
