import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Avatar, BackButton, Card, Screen, ScreenHeader, Tappable } from '@/components/ui';
import { Bookmark, ChevronRight, type LucideIcon, User } from '@/components/ui/icons';
import { useMyList } from '@/features/my-list/MyListContext';
import { colors, layout, spacing } from '@/theme';

export default function ProfileScreen() {
  const { listIds } = useMyList();

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="You" />}>
      <View style={styles.who}>
        <Avatar size={84} />
        <AppText variant="section">Guest</AppText>
        <AppText color="textSecondary" align="center">
          Sign up arrives in a later build, along with your @handle and posts.
        </AppText>
      </View>

      <Card padded={false}>
        <Row
          icon={Bookmark}
          label="My List"
          detail={listIds.length ? `${listIds.length} saved` : undefined}
          onPress={() => router.push('/my-list')}
        />
        <View style={styles.divider} />
        <Row
          icon={User}
          label="Settings"
          onPress={() => router.push({ pathname: '/soon', params: { title: 'Settings' } })}
        />
      </Card>
    </Screen>
  );
}

function Row({
  icon: Icon,
  label,
  detail,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  detail?: string;
  onPress: () => void;
}) {
  return (
    <Tappable onPress={onPress} accessibilityLabel={label} style={styles.row}>
      <Icon size={20} color={colors.garnet} strokeWidth={layout.iconStroke} />
      <AppText variant="bodyStrong" style={styles.rowLabel}>
        {label}
      </AppText>
      {detail && (
        <AppText variant="meta" color="textSecondary">
          {detail}
        </AppText>
      )}
      <ChevronRight size={18} color={colors.textSecondary} strokeWidth={layout.iconStroke} />
    </Tappable>
  );
}

const styles = StyleSheet.create({
  who: { alignItems: 'center', gap: spacing.xs, paddingTop: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.md,
  },
  rowLabel: { flex: 1 },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: spacing.md },
});
