import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, PeopleStack, Tappable } from '@/components/ui';
import { getActivity } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import { colors, fonts, radii, shadows, spacing } from '@/theme';

import { friendlyDate } from './dates';
import type { Plan } from './PlansContext';

/** A saved plan as a big photo card: first stop's photo, when, title, stops and who's coming. */
export function PlanCard({ plan }: { plan: Plan }) {
  const stops = plan.activityIds.map(getActivity).filter((a) => a !== undefined);
  const cover = stops[0] ? seedImages[stops[0].image] : null;
  const when = plan.date ? friendlyDate(plan.date) : 'Someday';
  const meta = [
    `${stops.length} ${stops.length === 1 ? 'stop' : 'stops'}`,
    plan.people.length ? `with ${plan.people.join(', ')}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Tappable
      onPress={() => router.push(`/plans/${plan.id}`)}
      accessibilityRole="link"
      accessibilityLabel={`${plan.title}, ${when}${plan.time ? ` at ${plan.time}` : ''}. ${meta}`}
      style={[styles.card, shadows.card]}
    >
      {cover ? (
        <Image source={cover} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      ) : null}
      <LinearGradient
        colors={['rgba(13,22,36,0)', 'rgba(13,22,36,0.72)']}
        locations={[0.3, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.when}>
        <AppText variant="label" color="deep">
          {when}
          {plan.time ? ` · ${plan.time}` : ''}
        </AppText>
      </View>
      <View style={styles.bottom}>
        <View style={styles.text}>
          <AppText style={styles.title} numberOfLines={2}>
            {plan.title}
          </AppText>
          <AppText variant="meta" color="white" numberOfLines={1}>
            {meta}
          </AppText>
        </View>
        <PeopleStack people={plan.people} size={28} />
      </View>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 200,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.soft,
    justifyContent: 'space-between',
    padding: spacing.sm,
  },
  when: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
  },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.display.bold, fontSize: 22, lineHeight: 27, color: colors.white },
});
