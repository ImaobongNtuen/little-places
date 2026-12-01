import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  Button,
  Card,
  PeopleStack,
  EmptyState,
  Fab,
  BackButton,
  Screen,
  ScreenHeader,
  Tappable,
  useToast,
} from '@/components/ui';
import { Check, Trash2 } from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { friendlyDate, toISODate } from '@/features/plan/dates';
import { usePlans, type Plan } from '@/features/plan/PlansContext';
import { WeekStrip } from '@/features/plan/WeekStrip';
import { colors, radii, spacing } from '@/theme';

/** "Your plans": week strip, plan cards, Someday. Reached from the Plan map. */
export default function PlansScreen() {
  const { plans } = usePlans();
  const gate = useSignUpGate();
  const [day, setDay] = useState(toISODate(new Date()));

  const active = plans.filter((p) => p.status === 'planned');
  const dated = active.filter((p) => p.date === day);
  const someday = active.filter((p) => p.date === null);
  const marked = active.map((p) => p.date).filter((d): d is string => !!d);

  return (
    <Screen
      withTabBar={false}
      header={<ScreenHeader left={<BackButton />} title="Your plans" />}
      overlay={
        <Fab
          aboveTabBar={false}
          label="New plan"
          onPress={() => gate(() => router.push('/plan/new'))}
        />
      }
    >
      <WeekStrip selected={day} onSelect={setDay} marked={marked} />

      <View style={styles.section}>
        <AppText variant="section">{friendlyDate(day)}</AppText>
        {dated.length === 0 ? (
          <EmptyState
            title="Nothing planned"
            body={
              active.length
                ? 'A free day. Lovely.'
                : 'When something looks fun, pop it in a plan and we’ll keep it handy.'
            }
            actionLabel="Plan something"
            onAction={() =>
              gate(() => router.push({ pathname: '/plan/new', params: { date: day } }))
            }
          />
        ) : (
          dated.map((p) => <PlanCard key={p.id} plan={p} />)
        )}
      </View>

      {someday.length > 0 && (
        <View style={styles.section}>
          <AppText variant="section">Someday</AppText>
          <AppText variant="small" color="textSecondary">
            No date yet, no pressure.
          </AppText>
          {someday.map((p) => (
            <PlanCard key={p.id} plan={p} />
          ))}
        </View>
      )}
    </Screen>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  const { removePlan } = usePlans();
  const toast = useToast();
  const stops = plan.activityIds.map(getActivity).filter((a) => a !== undefined);

  return (
    <Card style={styles.card}>
      <View style={styles.cardHead}>
        <Tappable
          onPress={() => router.push(`/plans/${plan.id}`)}
          accessibilityRole="link"
          accessibilityLabel={`Open ${plan.title}`}
          style={styles.flex}
        >
          <AppText variant="cardTitle">{plan.title}</AppText>
          <AppText variant="meta" color="textSecondary">
            {plan.date ? friendlyDate(plan.date) : 'Someday'}
            {plan.time ? ` · ${plan.time}` : ''}
          </AppText>
        </Tappable>
        <PeopleStack people={plan.people} size={26} />
        <Tappable
          onPress={() => {
            removePlan(plan.id);
            toast('Plan removed');
          }}
          accessibilityLabel={`Remove ${plan.title}`}
          hitSlop={10}
        >
          <Trash2 size={18} color={colors.textSecondary} strokeWidth={1.7} />
        </Tappable>
      </View>

      <View style={styles.timeline}>
        {stops.map((a, i) => (
          <Tappable
            key={a.id}
            onPress={() => router.push(`/activity/${a.id}`)}
            accessibilityRole="link"
            accessibilityLabel={a.title}
            style={styles.stop}
          >
            <View style={styles.rail}>
              <View style={styles.dot} />
              {i < stops.length - 1 && <View style={styles.line} />}
            </View>
            <AppText style={styles.stopText}>{a.title}</AppText>
          </Tappable>
        ))}
      </View>

      <Button
        label="Mark as done"
        icon={Check}
        size="sm"
        onPress={() => router.push(`/plans/${plan.id}/done`)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  card: { gap: spacing.sm },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  flex: { flex: 1 },
  timeline: { paddingLeft: 2 },
  stop: { flexDirection: 'row', gap: spacing.sm, minHeight: 34 },
  rail: { width: 12, alignItems: 'center' },
  dot: {
    width: 12,
    height: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryInk,
    marginTop: 4,
  },
  line: { flex: 1, width: 2, backgroundColor: colors.soft, marginVertical: 2 },
  stopText: { flex: 1, paddingBottom: spacing.xs },
});
