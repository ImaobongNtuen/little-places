import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import MapView from 'react-native-maps';

import { AppText, Button, Card, PeopleStack, Tappable } from '@/components/ui';
import { MapPin, Plus } from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { regionForArea } from '@/features/plan/areas';
import { friendlyDate, toISODate } from '@/features/plan/dates';
import { usePlans } from '@/features/plan/PlansContext';
import { colors, fonts, radii, spacing } from '@/theme';

/** The next dated plan (or the newest "Someday" one), with a small map. */
export function UpNextCard() {
  const { plans } = usePlans();
  const { prefs } = usePrefs();
  const today = toISODate(new Date());

  const upcoming = plans.filter((p) => p.status === 'planned');
  const next =
    upcoming
      .filter((p) => p.date && p.date >= today)
      .sort((a, b) => (a.date! < b.date! ? -1 : 1))[0] ?? upcoming.find((p) => !p.date);

  if (!next) {
    return (
      <Card style={styles.card}>
        <AppText variant="label" color="textSecondary">
          Up next
        </AppText>
        <AppText style={styles.title}>Nothing planned yet</AppText>
        <AppText color="textSecondary">
          Pick a few things, add your people, and make a day of it.
        </AppText>
        <Button label="Plan something" icon={Plus} onPress={() => router.push('/plan/new')} />
      </Card>
    );
  }

  const first = next.activityIds[0] ? getActivity(next.activityIds[0]) : undefined;

  return (
    <Tappable
      onPress={() => router.push(`/plans/${next.id}`)}
      accessibilityLabel={`Up next: ${next.title}`}
    >
      <Card style={[styles.card, styles.row]}>
        <View style={styles.text}>
          <AppText variant="label" color="textSecondary">
            Up next
          </AppText>
          <AppText style={styles.title} numberOfLines={3}>
            {next.title}
          </AppText>
          <View style={styles.pills}>
            <View style={styles.pillDark}>
              <AppText variant="meta" color="white">
                {next.activityIds.length} {next.activityIds.length === 1 ? 'stop' : 'stops'}
              </AppText>
            </View>
            <View style={styles.pill}>
              <AppText variant="meta">
                {next.date ? friendlyDate(next.date) : 'Someday'}
                {next.time ? ` ${next.time}` : ''}
              </AppText>
            </View>
          </View>
          {first && (
            <View style={styles.meta}>
              <MapPin size={14} color={colors.textSecondary} strokeWidth={1.8} />
              <AppText variant="meta" color="textSecondary" numberOfLines={1}>
                Starts with {first.title.toLowerCase()}
              </AppText>
            </View>
          )}
          <PeopleStack people={next.people} size={26} />
        </View>
        <View style={styles.mapWrap} pointerEvents="none">
          <MapView
            style={StyleSheet.absoluteFill}
            initialRegion={regionForArea(prefs.area)}
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            pitchEnabled={false}
            liteMode
            showsPointsOfInterests={false}
            toolbarEnabled={false}
          />
          <View style={styles.youDot} />
        </View>
      </Card>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs, borderRadius: radii.xl, padding: spacing.lg - 2 },
  row: { flexDirection: 'row', gap: spacing.md },
  text: { flex: 1, gap: spacing.xs },
  title: { fontFamily: fonts.display.bold, fontSize: 26, lineHeight: 30, color: colors.text },
  pills: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  pillDark: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  mapWrap: {
    width: 116,
    height: 132,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
    alignSelf: 'center',
  },
  youDot: {
    position: 'absolute',
    left: 50,
    top: 58,
    width: 16,
    height: 16,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    borderWidth: 3,
    borderColor: colors.white,
  },
});
