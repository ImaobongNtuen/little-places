import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, Segmented } from '@/components/ui';
import { useThingsDone } from '@/features/done/ThingsDoneContext';
import { useMemories } from '@/features/memories/MemoriesContext';
import { colors, radii, spacing } from '@/theme';

import {
  monthGrid,
  outingStats,
  outingsHeadline,
  weekDays,
  wentOutOn,
  type Period,
} from './outings';

const PERIODS = ['Week', 'Month', 'Year'] as const;
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

/** How often you've gone out this week / month / year (memories + things done). */
export function OutingsCalendar() {
  const [tab, setTab] = useState<(typeof PERIODS)[number]>('Week');
  const { memories } = useMemories();
  const { doneItems } = useThingsDone();
  const [today] = useState(() => new Date());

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

  const period = tab.toLowerCase() as Period;
  const count = stats[period];

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <AppText variant="section" style={styles.flex}>
          Your outings
        </AppText>
        <View style={styles.segment}>
          <Segmented options={PERIODS} value={tab} onChange={setTab} />
        </View>
      </View>
      <AppText color="textSecondary">{outingsHeadline(count, period)}</AppText>

      {tab === 'Week' && (
        <View style={styles.week}>
          {weekDays(today).map((d, i) => {
            const isToday = d.toDateString() === today.toDateString();
            const went = wentOutOn(stats, d);
            return (
              <View
                key={i}
                style={[styles.pill, isToday && styles.pillToday]}
                accessible
                accessibilityLabel={`${DAY[i]} ${d.getDate()}${went ? ', went out' : ''}${isToday ? ', today' : ''}`}
              >
                <View
                  style={[
                    styles.dot,
                    went && { backgroundColor: isToday ? colors.white : colors.accent },
                  ]}
                />
                <AppText variant="meta" color={isToday ? 'white' : 'textSecondary'}>
                  {DAY[i]}
                </AppText>
                <AppText variant="cardTitle" color={isToday ? 'white' : 'text'}>
                  {d.getDate()}
                </AppText>
              </View>
            );
          })}
        </View>
      )}

      {tab === 'Month' && (
        <View style={styles.month} accessible accessibilityLabel={outingsHeadline(count, 'month')}>
          {monthGrid(today).map((d, i) => (
            <View key={i} style={styles.monthCell}>
              {d && (
                <View
                  style={[
                    styles.monthDay,
                    wentOutOn(stats, d) && styles.monthDayOut,
                    d.toDateString() === today.toDateString() && styles.monthToday,
                  ]}
                >
                  <AppText variant="meta" color={wentOutOn(stats, d) ? 'white' : 'textSecondary'}>
                    {d.getDate()}
                  </AppText>
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      {tab === 'Year' && (
        <View style={styles.year} accessible accessibilityLabel={outingsHeadline(count, 'year')}>
          {stats.perMonth.map((n, i) => {
            const max = Math.max(1, ...stats.perMonth);
            return (
              <View key={i} style={styles.yearCol}>
                <View style={styles.yearTrack}>
                  <View
                    style={[
                      styles.yearBar,
                      { height: `${Math.max(n ? 12 : 0, (n / max) * 100)}%` },
                      i === today.getMonth() && { backgroundColor: colors.primary },
                    ]}
                  />
                </View>
                <AppText variant="meta" color={i === today.getMonth() ? 'text' : 'textSecondary'}>
                  {MONTH[i]}
                </AppText>
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, borderRadius: radii.xl, padding: spacing.lg - 2 },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  segment: { width: 190 },
  week: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  pill: {
    flex: 1,
    height: 82,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  pillToday: { backgroundColor: colors.primary, borderColor: colors.primary },
  dot: { width: 6, height: 6, borderRadius: radii.pill, marginBottom: 2 },
  month: { flexDirection: 'row', flexWrap: 'wrap' },
  monthCell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 3 },
  monthDay: { flex: 1, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center' },
  monthDayOut: { backgroundColor: colors.accent },
  monthToday: { borderWidth: 1.5, borderColor: colors.primary },
  year: { flexDirection: 'row', gap: 4, height: 120 },
  yearCol: { flex: 1, alignItems: 'center', gap: 4 },
  yearTrack: {
    flex: 1,
    width: '100%',
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  yearBar: { width: '100%', backgroundColor: colors.accent, borderRadius: radii.sm },
});
