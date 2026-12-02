import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  AppText,
  Button,
  Card,
  Sheet,
  Tappable,
  TextField,
  useTabBarClearance,
  useToast,
} from '@/components/ui';
import {
  Bookmark,
  LayoutGrid,
  ListPlus,
  Lock,
  NotebookPen,
  type LucideIcon,
} from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { useThingsDone } from '@/features/done/ThingsDoneContext';
import { useJournal } from '@/features/journal/JournalContext';
import { OutingTag } from '@/features/journal/OutingTag';
import { useLists } from '@/features/lists/ListsContext';
import { EmptyMemories } from '@/features/memories/EmptyMemories';
import { useMemories } from '@/features/memories/MemoriesContext';
import { useMyList } from '@/features/my-list/MyListContext';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { friendlyDateTime } from '@/features/plan/dates';
import {
  AddMomentCard,
  DoneMomentCard,
  MemoryMomentCard,
  momentDate,
  type Moment,
} from '@/features/profile/MomentCard';
import { ProfileHero } from '@/features/profile/ProfileHero';
import { colors, layout, radii, spacing } from '@/theme';

const BIO_MAX = 150;

type Tab = 'memories' | 'saves' | 'journal';
const TABS: { key: Tab; icon: LucideIcon; label: string }[] = [
  { key: 'memories', icon: LayoutGrid, label: 'Memories and things done' },
  { key: 'saves', icon: Bookmark, label: 'Saves' },
  { key: 'journal', icon: NotebookPen, label: 'Journal (private)' },
];

/**
 * Social profile: a sky-blue header (stickers, big photo, name, counts, bio, tags), then three
 * icon tabs: memories and things done (as cards), saves (lists) and the private journal.
 */
export default function ProfileScreen() {
  const { prefs, updatePrefs } = usePrefs();
  const { memories } = useMemories();
  const { doneItems } = useThingsDone();
  const { listIds } = useMyList();
  const { lists } = useLists();
  const { width } = useWindowDimensions();
  const bottom = useTabBarClearance();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('memories');
  const [bioOpen, setBioOpen] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const bio = prefs.bio?.trim() ?? '';

  const moments = useMemo<Moment[]>(
    () =>
      [
        ...memories.map((memory) => ({ kind: 'memory' as const, memory })),
        ...doneItems.map((item) => ({ kind: 'done' as const, item })),
      ].sort((a, b) => momentDate(b).localeCompare(momentDate(a))),
    [memories, doneItems],
  );
  const saves = listIds.length + lists.reduce((n, l) => n + l.activityIds.length, 0);
  const cardWidth = (width - layout.screenPadding * 2 - spacing.sm) / 2;

  const editBio = () => {
    setBioDraft(bio);
    setBioOpen(true);
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: bottom }}
        showsVerticalScrollIndicator={false}
      >
        <ProfileHero
          name="Guest"
          bio={bio}
          area={prefs.area}
          interests={prefs.interests}
          counts={[
            { value: memories.length, label: 'Memories', onPress: () => setTab('memories') },
            { value: doneItems.length, label: 'Done', onPress: () => setTab('memories') },
            { value: saves, label: 'Saves', onPress: () => setTab('saves') },
          ]}
          onEditBio={editBio}
        />

        <View style={styles.body}>
          <View style={styles.tabs} accessibilityRole="tablist">
            {TABS.map((t) => {
              const active = t.key === tab;
              return (
                <Tappable
                  key={t.key}
                  onPress={() => setTab(t.key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={t.label}
                  style={[styles.tab, active && styles.tabActive]}
                >
                  <t.icon
                    size={24}
                    color={active ? colors.primaryInk : colors.textSecondary}
                    strokeWidth={active ? 2.1 : 1.7}
                  />
                </Tappable>
              );
            })}
          </View>

          {tab === 'memories' && <MemoriesTab moments={moments} cardWidth={cardWidth} />}
          {tab === 'saves' && <SavesTab cardWidth={cardWidth} />}
          {tab === 'journal' && <JournalTab />}
        </View>
      </ScrollView>

      <Sheet visible={bioOpen} onClose={() => setBioOpen(false)} accessibilityLabel="Your bio">
        <AppText variant="section">Your bio</AppText>
        <TextField
          placeholder="e.g. Sunset chaser. Always up for karaoke."
          value={bioDraft}
          onChangeText={setBioDraft}
          maxLength={BIO_MAX}
          multiline
          autoFocus
        />
        <AppText variant="meta" color="textSecondary" align="right">
          {bioDraft.length}/{BIO_MAX}
        </AppText>
        <Button
          label="Save bio"
          fullWidth
          onPress={() => {
            updatePrefs({ bio: bioDraft.trim() });
            setBioOpen(false);
            toast(bioDraft.trim() ? 'Bio saved' : 'Bio removed');
          }}
        />
      </Sheet>
    </View>
  );
}

function MemoriesTab({ moments, cardWidth }: { moments: Moment[]; cardWidth: number }) {
  const gate = useSignUpGate();
  const { entries } = useJournal();
  const journaled = useMemo(() => new Set(entries.map((e) => e.memoryId)), [entries]);
  const log = () => gate(() => router.push('/memories/new'));

  if (moments.length === 0) return <EmptyMemories onStart={log} />;

  return (
    <View style={styles.grid}>
      <AddMomentCard width={cardWidth} onPress={log} />
      {moments.map((m) =>
        m.kind === 'memory' ? (
          <MemoryMomentCard
            key={m.memory.id}
            memory={m.memory}
            journaled={journaled.has(m.memory.id)}
            width={cardWidth}
            onPress={() => router.push(`/memories/${m.memory.id}`)}
          />
        ) : (
          <DoneMomentCard
            key={m.item.id}
            item={m.item}
            width={cardWidth}
            onPress={() => {
              const first = m.item.activityIds[0];
              if (first) router.push(`/activity/${first}`);
            }}
          />
        ),
      )}
    </View>
  );
}

function SavesTab({ cardWidth }: { cardWidth: number }) {
  const { listIds } = useMyList();
  const { lists, createList } = useLists();
  const gate = useSignUpGate();
  const toast = useToast();
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState('');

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
    <View style={styles.grid}>
      {listCards.map((l) => {
        const cover = l.ids[0] ? getActivity(l.ids[0]) : undefined;
        return (
          <Tappable
            key={l.id}
            onPress={() => router.push(l.href)}
            accessibilityLabel={`${l.name}, ${l.ids.length} saved`}
            style={[styles.listCard, { width: cardWidth }]}
          >
            <View style={[styles.listCover, { height: cardWidth }]}>
              {cover ? (
                <Image
                  source={seedImages[cover.image]}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                />
              ) : (
                <Bookmark size={26} color={colors.dotInactive} strokeWidth={1.6} />
              )}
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
        style={[styles.newList, { width: cardWidth, height: cardWidth }]}
      >
        <ListPlus size={26} color={colors.primaryInk} strokeWidth={1.8} />
        <AppText variant="cardTitle" color="primaryInk">
          New list
        </AppText>
      </Tappable>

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
    </View>
  );
}

function JournalTab() {
  const { entries } = useJournal();
  const recent = entries.slice(0, 5);

  return (
    <View style={styles.journal}>
      <View style={styles.inline}>
        <Lock size={14} color={colors.textSecondary} strokeWidth={layout.iconStroke} />
        <AppText variant="small" color="textSecondary">
          Just for you. Tag a note to an outing from any memory.
        </AppText>
      </View>
      {recent.map((e) => (
        <Card key={e.id} style={styles.entry}>
          <AppText variant="meta" color="textSecondary">
            {friendlyDateTime(e.createdAt)}
          </AppText>
          <AppText numberOfLines={3}>{e.body}</AppText>
          <OutingTag memoryId={e.memoryId} />
        </Card>
      ))}
      <Button
        label={entries.length ? 'Open your journal' : 'Write your first note'}
        icon={NotebookPen}
        variant="secondary"
        fullWidth
        onPress={() => router.push('/journal')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { paddingHorizontal: layout.screenPadding, gap: spacing.md },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginHorizontal: -layout.screenPadding,
    marginBottom: -spacing.xs,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginBottom: -1,
  },
  tabActive: { borderBottomColor: colors.primaryInk },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  listCard: { gap: 4 },
  listCover: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newList: {
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderInput,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  journal: { gap: spacing.sm },
  entry: { gap: 6 },
});
