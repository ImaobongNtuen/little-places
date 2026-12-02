import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  AppText,
  Avatar,
  BackButton,
  Button,
  Card,
  EmptyState,
  IconButton,
  PeopleStack,
  Screen,
  ScreenHeader,
  Sheet,
  Tappable,
  TextField,
  useToast,
} from '@/components/ui';
import {
  ChevronRight,
  CircleCheck,
  ListPlus,
  MapPin,
  NotebookPen,
  Settings,
  type LucideIcon,
} from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { useThingsDone } from '@/features/done/ThingsDoneContext';
import { buildFeed } from '@/features/explore/feed';
import { useLists } from '@/features/lists/ListsContext';
import { useMemories } from '@/features/memories/MemoriesContext';
import { useMyList } from '@/features/my-list/MyListContext';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { friendlyDateTime } from '@/features/plan/dates';
import { colors, fonts, layout, radii, spacing } from '@/theme';

export default function ProfileScreen() {
  const { prefs } = usePrefs();
  const { memories } = useMemories();
  const { doneItems } = useThingsDone();
  const { listIds } = useMyList();
  const { lists, createList } = useLists();
  const gate = useSignUpGate();
  const toast = useToast();
  const { width } = useWindowDimensions();
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const myPosts = buildFeed(memories).filter((p) => p.kind === 'mine');
  const cell = (width - layout.screenPadding * 2 - 8) / 3;
  const listCards = [
    { id: 'my-list', name: 'My List', ids: listIds, href: '/my-list' as const },
    ...lists.map((l) => ({
      id: l.id,
      name: l.name,
      ids: l.activityIds,
      href: `/lists/${l.id}` as const,
    })),
  ];

  return (
    <Screen
      withTabBar={false}
      header={
        <ScreenHeader
          left={<BackButton />}
          title="Profile"
          right={
            <IconButton
              icon={Settings}
              accessibilityLabel="Settings"
              onPress={() => router.push('/settings')}
            />
          }
        />
      }
    >
      <View style={styles.who}>
        <Avatar size={76} />
        <View style={styles.flex}>
          <AppText style={styles.name}>Guest</AppText>
          <Tappable
            onPress={() => router.push('/area')}
            accessibilityRole="link"
            accessibilityLabel={prefs.area ? `Around ${prefs.area}. Change area` : 'Set your area'}
            hitSlop={8}
            style={styles.area}
          >
            <MapPin size={14} color={colors.textSecondary} strokeWidth={layout.iconStroke} />
            <AppText color="textSecondary" numberOfLines={1} style={styles.areaText}>
              {prefs.area ?? 'Set your area'}
            </AppText>
            {prefs.area && (
              <AppText variant="link" color="primaryInk">
                Change
              </AppText>
            )}
          </Tappable>
          <Tappable
            onPress={() => router.push({ pathname: '/soon', params: { title: 'Sign up' } })}
            accessibilityRole="link"
            accessibilityLabel="Make a free account"
            hitSlop={8}
          >
            <AppText variant="link" color="primaryInk">
              Make a free account →
            </AppText>
          </Tappable>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <AppText variant="section" style={styles.flex}>
            My lists
          </AppText>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.bleed}
          contentContainerStyle={styles.listRow}
        >
          {listCards.map((l) => {
            const cover = l.ids[0] ? getActivity(l.ids[0]) : undefined;
            return (
              <Tappable
                key={l.id}
                onPress={() => router.push(l.href)}
                accessibilityLabel={`${l.name} list`}
                style={styles.listCard}
              >
                <View style={styles.listCover}>
                  {cover ? (
                    <Image
                      source={seedImages[cover.image]}
                      style={StyleSheet.absoluteFill}
                      contentFit="cover"
                    />
                  ) : null}
                </View>
                <AppText variant="cardTitle" numberOfLines={1}>
                  {l.name}
                </AppText>
                <AppText variant="meta" color="textSecondary">
                  {l.ids.length
                    ? `${l.ids.length} ${l.ids.length === 1 ? 'idea' : 'ideas'}`
                    : 'Empty for now'}
                </AppText>
              </Tappable>
            );
          })}
          <Tappable
            onPress={() => gate(() => setNewOpen(true))}
            accessibilityLabel="Make a new list"
            style={[styles.listCard, styles.newList]}
          >
            <ListPlus size={26} color={colors.primaryInk} strokeWidth={1.8} />
            <AppText variant="cardTitle" color="primaryInk">
              New list
            </AppText>
          </Tappable>
        </ScrollView>
      </View>

      <View style={styles.section}>
        <AppText variant="section">Things done</AppText>
        {doneItems.length === 0 ? (
          <AppText color="textSecondary">
            Plans you finish without photos land here. Add photos and they become memories instead.
          </AppText>
        ) : (
          <Card padded={false}>
            {doneItems.map((d, i) => (
              <View key={d.id} style={[styles.doneRow, i > 0 && styles.divider]}>
                <CircleCheck size={22} color={colors.accent} strokeWidth={2} />
                <View style={styles.flex}>
                  <AppText variant="bodyStrong" numberOfLines={1}>
                    {d.title}
                  </AppText>
                  <AppText variant="meta" color="textSecondary">
                    {friendlyDateTime(d.doneAt)}
                    {d.people.length ? ` · with ${d.people.join(', ')}` : ''}
                  </AppText>
                </View>
                <PeopleStack people={d.people} size={24} />
              </View>
            ))}
          </Card>
        )}
      </View>

      <View style={styles.section}>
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

      <Card padded={false}>
        <Row
          icon={NotebookPen}
          label="Journal"
          detail="Private"
          onPress={() => router.push('/journal')}
        />
        <View style={styles.divider} />
        <Row icon={Settings} label="Settings & privacy" onPress={() => router.push('/settings')} />
      </Card>

      <Sheet visible={newOpen} onClose={() => setNewOpen(false)} accessibilityLabel="New list">
        <AppText variant="section">New list</AppText>
        <TextField
          placeholder="e.g. Before I’m 30, Rainy days"
          value={newName}
          onChangeText={setNewName}
          autoFocus
        />
        <Button
          label="Create list"
          icon={ListPlus}
          fullWidth
          disabled={!newName.trim()}
          onPress={() => {
            const list = createList(newName);
            setNewOpen(false);
            setNewName('');
            toast('List created');
            router.push(`/lists/${list.id}`);
          }}
        />
      </Sheet>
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
      <Icon size={20} color={colors.primaryInk} strokeWidth={layout.iconStroke} />
      <AppText variant="bodyStrong" style={styles.flex}>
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
  who: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { fontFamily: fonts.display.bold, fontSize: 24, lineHeight: 29, color: colors.text },
  flex: { flex: 1 },
  area: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  areaText: { flexShrink: 1 },
  section: { gap: spacing.sm },
  sectionHead: { flexDirection: 'row', alignItems: 'center' },
  bleed: { marginHorizontal: -layout.screenPadding },
  listRow: { gap: spacing.sm, paddingHorizontal: layout.screenPadding },
  listCard: { width: 140, gap: 4 },
  listCover: {
    height: 140,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  newList: {
    height: 140,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderInput,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm },
  divider: { height: 1, backgroundColor: colors.border, borderTopWidth: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  cell: { borderRadius: radii.sm, backgroundColor: colors.surface },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.md,
  },
});
