import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, IconButton, Tappable } from '@/components/ui';
import { Bookmark, Check, Clock, Plus, Wallet } from '@/components/ui/icons';
import { seedImages } from '@/data/seed/images';
import { budgetLabels, timeLabels, type Activity } from '@/data/seed/types';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { useMyList } from '@/features/my-list/MyListContext';
import { colors, layout, radii, shadows, spacing } from '@/theme';

type Props = {
  activity: Activity;
  width?: number;
  onPress?: () => void;
};

/** Photo card for "Things to do": photo + bookmark, title, two tags, Add to my list. */
export function ActivityCard({ activity, width = 232, onPress }: Props) {
  const { isInList, isSaved, toggleInList, toggleSaved } = useMyList();
  const inList = isInList(activity.id);
  const saved = isSaved(activity.id);
  const gate = useSignUpGate();

  return (
    <View style={[styles.card, shadows.card, { width }]}>
      <Tappable onPress={onPress} accessibilityLabel={activity.title} accessibilityRole="link">
        <Image
          source={seedImages[activity.image]}
          style={styles.photo}
          contentFit="cover"
          transition={200}
          accessible={false}
        />
      </Tappable>
      <IconButton
        icon={Bookmark}
        appearance="float"
        size={34}
        active={saved}
        accessibilityLabel={saved ? 'Saved. Tap to unsave' : 'Save'}
        onPress={() => gate(() => toggleSaved(activity.id))}
        style={styles.bookmark}
      />
      <View style={styles.body}>
        <AppText variant="cardTitle" numberOfLines={2} style={styles.title}>
          {activity.title}
        </AppText>
        <View style={styles.tags}>
          <Tag icon="time" label={timeLabels[activity.timeBucket]} />
          <Tag icon="budget" label={budgetLabels[activity.budget]} />
        </View>
        <Button
          label={inList ? 'In my list' : 'Add to my list'}
          icon={inList ? Check : Plus}
          variant={inList ? 'outline' : 'primary'}
          size="sm"
          fullWidth
          onPress={() => gate(() => toggleInList(activity.id))}
        />
      </View>
    </View>
  );
}

function Tag({ icon, label }: { icon: 'time' | 'budget'; label: string }) {
  const Icon = icon === 'time' ? Clock : Wallet;
  return (
    <View style={styles.tag}>
      <Icon size={14} color={colors.textSecondary} strokeWidth={layout.iconStroke + 0.1} />
      <AppText variant="meta" color="textSecondary">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  photo: { width: '100%', height: 140, backgroundColor: colors.surface },
  bookmark: { position: 'absolute', top: 10, right: 10 },
  body: { padding: spacing.sm, gap: spacing.xs },
  title: { minHeight: 40 },
  tags: { flexDirection: 'row', gap: spacing.sm },
  tag: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
});
