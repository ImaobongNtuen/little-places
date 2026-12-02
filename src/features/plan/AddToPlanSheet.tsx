import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, PeopleStack, Sheet, Tappable, useToast } from '@/components/ui';
import { CalendarDays, ChevronRight, Plus } from '@/components/ui/icons';
import { colors, layout, radii, spacing } from '@/theme';

import { friendlyDate } from './dates';
import { usePlans } from './PlansContext';

/**
 * Add an activity to one of your upcoming plans (then add people there), or start a new plan
 * with it.
 */
export function AddToPlanSheet({
  activityId,
  visible,
  onClose,
}: {
  activityId: string;
  visible: boolean;
  onClose: () => void;
}) {
  const { plans, addStop } = usePlans();
  const toast = useToast();
  const upcoming = plans.filter((p) => p.status === 'planned');

  return (
    <Sheet visible={visible} onClose={onClose} accessibilityLabel="Add to a plan">
      <AppText variant="section">Add to a plan</AppText>
      {upcoming.length > 0 && (
        <View style={styles.rows}>
          {upcoming.map((p) => {
            const already = p.activityIds.includes(activityId);
            return (
              <Tappable
                key={p.id}
                onPress={() => {
                  if (!already) addStop(p.id, activityId);
                  toast(already ? 'Already in this plan' : `Added to “${p.title}”`);
                  onClose();
                  router.navigate(`/plans/${p.id}`);
                }}
                accessibilityLabel={`Add to ${p.title}`}
                style={styles.row}
              >
                <View style={styles.icon}>
                  <CalendarDays size={18} color={colors.primaryInk} strokeWidth={1.8} />
                </View>
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{p.title}</AppText>
                  <AppText variant="meta" color="textSecondary">
                    {p.date ? friendlyDate(p.date) : 'Someday'} · {p.activityIds.length}{' '}
                    {p.activityIds.length === 1 ? 'stop' : 'stops'}
                  </AppText>
                </View>
                <PeopleStack people={p.people} size={24} />
                <ChevronRight size={18} color={colors.textSecondary} strokeWidth={1.8} />
              </Tappable>
            );
          })}
        </View>
      )}
      <Button
        label="New plan with this"
        icon={Plus}
        fullWidth
        onPress={() => {
          onClose();
          router.push({ pathname: '/plan/new', params: { activityId } });
        }}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  rows: { gap: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: layout.minTouch + 12,
    padding: spacing.sm,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
});
