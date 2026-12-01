import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  AppText,
  Avatar,
  BackButton,
  Button,
  Card,
  EmptyState,
  Screen,
  ScreenHeader,
  Tappable,
} from '@/components/ui';
import {
  Bookmark,
  ChevronRight,
  NotebookPen,
  Settings,
  type LucideIcon,
} from '@/components/ui/icons';
import { buildFeed } from '@/features/explore/feed';
import { useMemories } from '@/features/memories/MemoriesContext';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { colors, layout, radii, spacing } from '@/theme';

export default function ProfileScreen() {
  const { prefs } = usePrefs();
  const { memories } = useMemories();
  const { width } = useWindowDimensions();
  const myPosts = buildFeed(memories).filter((p) => p.kind === 'mine');
  const cell = (width - layout.screenPadding * 2 - 8) / 3;

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="You" />}>
      <View style={styles.who}>
        <Avatar size={84} />
        <AppText variant="section">Guest</AppText>
        <AppText color="textSecondary" align="center">
          {prefs.area ? `Usually around ${prefs.area}` : 'Browsing as a guest'}
        </AppText>
        <Button
          label="Make a free account"
          size="sm"
          onPress={() => router.push({ pathname: '/soon', params: { title: 'Sign up' } })}
          style={styles.cta}
        />
      </View>

      <Card padded={false}>
        <Row icon={Bookmark} label="My List" onPress={() => router.push('/my-list')} />
        <Divider />
        <Row
          icon={NotebookPen}
          label="Journal"
          detail="Private"
          onPress={() => router.push('/journal')}
        />
        <Divider />
        <Row icon={Settings} label="Settings & privacy" onPress={() => router.push('/settings')} />
      </Card>

      <View style={styles.posts}>
        <AppText variant="section">Shared to Explore</AppText>
        {myPosts.length === 0 ? (
          <EmptyState
            title="Nothing shared yet"
            body="Your memories are private. Flip “Share to Explore” on any one you’d like others to see."
          />
        ) : (
          <View style={styles.grid}>
            {myPosts.map((p) => (
              <Tappable
                key={p.id}
                onPress={() => router.push(`/post/${p.id}`)}
                accessibilityLabel={p.label}
              >
                {p.image ? (
                  <Image
                    source={p.image}
                    style={[styles.cell, { width: cell, height: cell }]}
                    contentFit="cover"
                  />
                ) : (
                  <View style={[styles.cell, { width: cell, height: cell }]} />
                )}
              </Tappable>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

function Divider() {
  return <View style={styles.divider} />;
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
      <Icon size={20} color={colors.primaryInk} strokeWidth={layout.iconStroke} />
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
  cta: { alignSelf: 'center', marginTop: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.md,
  },
  rowLabel: { flex: 1 },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: spacing.md },
  posts: { gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  cell: { borderRadius: radii.sm, backgroundColor: colors.surface },
});
