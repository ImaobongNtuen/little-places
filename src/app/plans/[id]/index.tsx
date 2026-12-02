import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  AppText,
  BackButton,
  Button,
  Card,
  EmptyState,
  IconButton,
  PeoplePicker,
  Screen,
  ScreenHeader,
  Sheet,
  Tappable,
  useToast,
} from '@/components/ui';
import { CircleCheck, Plus, Trash2, X } from '@/components/ui/icons';
import { activities, getActivity } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import { friendlyDate } from '@/features/plan/dates';
import { usePlans } from '@/features/plan/PlansContext';
import { WeekStrip } from '@/features/plan/WeekStrip';
import { colors, fonts, radii, spacing } from '@/theme';

/** One plan: when, who's coming, the stops — and "Mark as done" to finish it. */
export default function PlanDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getPlan, updatePlan, removePlan, addStop } = usePlans();
  const plan = id ? getPlan(id) : undefined;
  const toast = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  if (!plan) {
    return (
      <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
        <EmptyState
          title="This plan’s gone"
          body="It may have been deleted."
          actionLabel="Your plans"
          onAction={() => router.dismissTo('/plan')}
        />
      </Screen>
    );
  }

  const stops = plan.activityIds.map(getActivity).filter((a) => a !== undefined);
  const done = plan.status === 'done';

  return (
    <Screen
      withTabBar={false}
      header={
        <ScreenHeader
          left={<BackButton />}
          right={
            <IconButton
              icon={Trash2}
              accessibilityLabel="Delete plan"
              onPress={() => setConfirmDelete(true)}
            />
          }
        />
      }
    >
      <View style={styles.head}>
        <AppText style={styles.title}>{plan.title}</AppText>
        <AppText color="textSecondary">
          {plan.date ? friendlyDate(plan.date) : 'Someday — no date yet'}
          {plan.time ? ` · ${plan.time}` : ''}
          {done ? ' · Done' : ''}
        </AppText>
      </View>

      {!done && (
        <View style={styles.block}>
          <AppText variant="label">When?</AppText>
          <WeekStrip selected={plan.date} onSelect={(date) => updatePlan(plan.id, { date })} />
          {plan.date && (
            <Tappable
              onPress={() => updatePlan(plan.id, { date: null })}
              accessibilityLabel="Make it someday"
              hitSlop={8}
            >
              <AppText variant="link" color="primaryInk">
                Make it “someday” instead
              </AppText>
            </Tappable>
          )}
        </View>
      )}

      <PeoplePicker
        people={plan.people}
        onChange={(people) => updatePlan(plan.id, { people })}
        label="Who’s coming?"
      />

      <View style={styles.block}>
        <AppText variant="label">Stops</AppText>
        {stops.length === 0 ? (
          <AppText color="textSecondary">No stops yet — add something fun.</AppText>
        ) : (
          <Card padded={false}>
            {stops.map((a, i) => (
              <View key={a.id} style={[styles.stop, i > 0 && styles.divider]}>
                <View style={styles.rail}>
                  <AppText variant="label" color="white">
                    {i + 1}
                  </AppText>
                </View>
                <Tappable
                  onPress={() => router.push(`/activity/${a.id}`)}
                  accessibilityRole="link"
                  accessibilityLabel={a.title}
                  style={styles.stopMain}
                >
                  <Image source={seedImages[a.image]} style={styles.thumb} contentFit="cover" />
                  <AppText variant="cardTitle" style={styles.flex} numberOfLines={2}>
                    {a.title}
                  </AppText>
                </Tappable>
                {!done && (
                  <IconButton
                    icon={X}
                    appearance="plain"
                    size={32}
                    accessibilityLabel={`Remove ${a.title}`}
                    onPress={() =>
                      updatePlan(plan.id, {
                        activityIds: plan.activityIds.filter((x) => x !== a.id),
                      })
                    }
                  />
                )}
              </View>
            ))}
          </Card>
        )}
        {!done && (
          <Button
            label="Add a stop"
            icon={Plus}
            variant="outline"
            size="sm"
            onPress={() => setAddOpen(true)}
          />
        )}
      </View>

      {!done && (
        <Button
          label="Mark as done"
          icon={CircleCheck}
          fullWidth
          onPress={() => router.push(`/plans/${plan.id}/done`)}
        />
      )}

      <Sheet visible={addOpen} onClose={() => setAddOpen(false)} accessibilityLabel="Add a stop">
        <AppText variant="section">Add a stop</AppText>
        <ScrollView style={styles.picker} showsVerticalScrollIndicator={false}>
          {activities
            .filter((a) => a.status === 'published' && !plan.activityIds.includes(a.id))
            .map((a) => (
              <Tappable
                key={a.id}
                onPress={() => {
                  addStop(plan.id, a.id);
                  setAddOpen(false);
                  toast(`Added ${a.title}`);
                }}
                accessibilityLabel={`Add ${a.title}`}
                style={styles.pickRow}
              >
                <Image source={seedImages[a.image]} style={styles.thumb} contentFit="cover" />
                <AppText variant="cardTitle" style={styles.flex} numberOfLines={2}>
                  {a.title}
                </AppText>
                <Plus size={20} color={colors.primaryInk} strokeWidth={2.2} />
              </Tappable>
            ))}
        </ScrollView>
      </Sheet>

      <Sheet
        visible={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        accessibilityLabel="Delete this plan?"
      >
        <AppText variant="section">Delete this plan?</AppText>
        <AppText color="textSecondary">Your memories and things done stay where they are.</AppText>
        <Button
          label="Delete plan"
          icon={Trash2}
          fullWidth
          onPress={() => {
            removePlan(plan.id);
            setConfirmDelete(false);
            toast('Plan deleted');
            router.back();
          }}
        />
        <Button
          label="Keep it"
          variant="outline"
          fullWidth
          onPress={() => setConfirmDelete(false)}
        />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  picker: { maxHeight: 380 },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 56 },
  head: { gap: 4 },
  title: { fontFamily: fonts.display.bold, fontSize: 30, lineHeight: 35, color: colors.text },
  block: { gap: spacing.sm },
  stop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  rail: {
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  thumb: { width: 44, height: 44, borderRadius: radii.sm },
  flex: { flex: 1 },
});
