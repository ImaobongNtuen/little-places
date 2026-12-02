import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, IconButton, Screen, ScreenHeader, Tappable } from '@/components/ui';
import { CalendarDays, Compass, MapIcon, Plus } from '@/components/ui/icons';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { PlanCard } from '@/features/plan/PlanCard';
import { usePlans } from '@/features/plan/PlansContext';
import { colors, radii, spacing } from '@/theme';

/**
 * Plans tab: your saved plans as photo cards (coming up, then someday), or a friendly empty
 * state. The + in the top bar starts a new plan; the map lives one tap away.
 */
export default function PlansScreen() {
  const { plans } = usePlans();
  const gate = useSignUpGate();
  const newPlan = () => gate(() => router.push('/plan/new'));

  const active = plans.filter((p) => p.status === 'planned');
  const dated = active
    .filter((p) => p.date !== null)
    .sort((a, b) => `${a.date} ${a.time ?? ''}`.localeCompare(`${b.date} ${b.time ?? ''}`));
  const someday = active.filter((p) => p.date === null);

  return (
    <Screen
      header={
        <ScreenHeader
          title="Plans"
          right={
            <View style={styles.headerRight}>
              <IconButton
                icon={MapIcon}
                accessibilityLabel="See places on the map"
                onPress={() => router.push('/map')}
              />
              <Tappable
                onPress={newPlan}
                accessibilityLabel="New plan"
                visualSize={40}
                style={styles.plus}
              >
                <Plus size={22} color={colors.white} strokeWidth={2.4} />
              </Tappable>
            </View>
          }
        />
      }
    >
      {active.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <CalendarDays size={36} color={colors.primaryInk} strokeWidth={1.6} />
          </View>
          <AppText variant="section" align="center">
            No plans yet
          </AppText>
          <AppText color="textSecondary" align="center">
            Pick something fun, add your people, and we’ll keep it here until you go.
          </AppText>
          <Button label="Make a plan" icon={Plus} onPress={newPlan} style={styles.emptyButton} />
          <View style={styles.emptyLinks}>
            <Tappable
              onPress={() => router.navigate('/explore')}
              accessibilityRole="link"
              accessibilityLabel="Browse ideas"
              hitSlop={8}
              style={styles.link}
            >
              <Compass size={16} color={colors.primaryInk} strokeWidth={2} />
              <AppText variant="link" color="primaryInk">
                Browse ideas
              </AppText>
            </Tappable>
            <Tappable
              onPress={() => router.push('/map')}
              accessibilityRole="link"
              accessibilityLabel="See places on the map"
              hitSlop={8}
              style={styles.link}
            >
              <MapIcon size={16} color={colors.primaryInk} strokeWidth={2} />
              <AppText variant="link" color="primaryInk">
                See the map
              </AppText>
            </Tappable>
          </View>
        </View>
      ) : (
        <>
          {dated.length > 0 && (
            <View style={styles.section}>
              <AppText variant="section">Coming up</AppText>
              {dated.map((p) => (
                <PlanCard key={p.id} plan={p} />
              ))}
            </View>
          )}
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
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  plus: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { gap: spacing.sm },
  empty: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.xxl * 2,
    paddingHorizontal: spacing.md,
  },
  emptyIcon: {
    width: 84,
    height: 84,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  emptyButton: { marginTop: spacing.sm },
  emptyLinks: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.sm },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
