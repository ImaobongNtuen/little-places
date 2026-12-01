import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { AppText, IconButton, Tappable } from '@/components/ui';
import { Check, Plus } from '@/components/ui/icons';
import { seedImages } from '@/data/seed/images';
import { budgetLabels, timeLabels, type Activity } from '@/data/seed/types';
import { useLists } from '@/features/lists/ListsContext';
import { useMyList } from '@/features/my-list/MyListContext';
import { fonts, radii, spacing } from '@/theme';

type Props = {
  activity: Activity;
  width?: number;
  height?: number;
  onPress?: () => void;
  /** Opens the "Add to a list" sheet. */
  onAddToList?: () => void;
};

/**
 * Big photo card: the photo fills the card, small pills for time and budget, the title sits
 * over a soft dark fade, and a round button adds it to a list.
 */
export function ActivityCard({ activity, width = 250, height = 300, onPress, onAddToList }: Props) {
  const { isInList } = useMyList();
  const { lists } = useLists();
  const listed = isInList(activity.id) || lists.some((l) => l.activityIds.includes(activity.id));

  return (
    <View style={[styles.card, { width, height }]}>
      <Tappable
        onPress={onPress}
        accessibilityLabel={activity.title}
        accessibilityRole="link"
        style={StyleSheet.absoluteFill}
      >
        <Image
          source={seedImages[activity.image]}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          accessible={false}
        />
        <LinearGradient colors={['rgba(13,22,36,0)', 'rgba(13,22,36,0.72)']} style={styles.fade} />
        <View style={styles.bottom}>
          <View style={styles.pills}>
            <Pill label={timeLabels[activity.timeBucket]} />
            <Pill label={budgetLabels[activity.budget]} />
          </View>
          <AppText variant="section" color="white" numberOfLines={2} style={styles.title}>
            {activity.title}
          </AppText>
        </View>
      </Tappable>
      {onAddToList && (
        <IconButton
          icon={listed ? Check : Plus}
          appearance="float"
          size={36}
          active={listed}
          accessibilityLabel={listed ? 'In your lists. Change lists' : 'Add to a list'}
          onPress={onAddToList}
          style={styles.add}
        />
      )}
    </View>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <View style={styles.pill}>
      <AppText variant="meta" color="white">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radii.xl, overflow: 'hidden' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '60%' },
  bottom: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    gap: spacing.xs,
  },
  pills: { flexDirection: 'row', gap: 6 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  title: { fontFamily: fonts.display.bold, fontSize: 22, lineHeight: 27 },
  add: { position: 'absolute', top: spacing.sm, right: spacing.sm },
});
