import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Check } from '@/components/ui/icons';
import { useThingsDone } from '@/features/done/ThingsDoneContext';
import { useMemories } from '@/features/memories/MemoriesContext';
import { colors, radii, spacing } from '@/theme';

import { outingStats, outingsHeadline, weekDays, wentOutOn } from './outings';

const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * This week, Monday to Sunday: round dates, today in navy, and a gold tick on every day
 * you went out (a memory or a thing done).
 */
export function OutingsCalendar() {
  const { memories } = useMemories();
  const { doneItems } = useThingsDone();
  const [today, setToday] = useState(() => new Date());
  // Home stays mounted, so refresh "today" when the screen or the app comes back.
  const refresh = useCallback(() => {
    const now = new Date();
    setToday((t) => (t.toDateString() === now.toDateString() ? t : now));
  }, []);
  useFocusEffect(refresh);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => sub.remove();
  }, [refresh]);

  const stats = useMemo(
    () =>
      outingStats(
        [
          ...memories.map((m) => new Date(m.completedAt)),
          ...doneItems.map((d) => new Date(d.doneAt)),
        ],
        today,
      ),
    [memories, doneItems, today],
  );

  return (
    <View style={styles.wrap}>
      <View style={styles.week} accessibilityLabel={outingsHeadline(stats.week, 'week')}>
        {weekDays(today).map((d, i) => {
          const isToday = d.toDateString() === today.toDateString();
          const went = wentOutOn(stats, d);
          return (
            <View
              key={i}
              style={styles.day}
              accessible
              accessibilityLabel={`${DAY[i]} ${d.getDate()}${went ? ', went out' : ''}${isToday ? ', today' : ''}`}
            >
              <AppText
                variant={isToday ? 'label' : 'meta'}
                color={isToday ? 'text' : 'textSecondary'}
              >
                {DAY[i]}
              </AppText>
              <View style={[styles.circle, isToday && styles.today, went && styles.went]}>
                {went ? (
                  <Check size={18} color={colors.white} strokeWidth={3} />
                ) : (
                  <AppText variant="cardTitle" color={isToday ? 'white' : 'text'}>
                    {d.getDate()}
                  </AppText>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const SIZE = 40;

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
  },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { flex: 1, alignItems: 'center', gap: 6 },
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: { backgroundColor: colors.primary },
  went: { backgroundColor: colors.sparkleGold },
});
