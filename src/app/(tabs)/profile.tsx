import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  AppText,
  Avatar,
  Button,
  Card,
  IconButton,
  Screen,
  ScreenHeader,
  Segmented,
  Sheet,
  Sparkle,
  Tappable,
  TextField,
  useToast,
} from '@/components/ui';
import { ListPlus, Lock, MapPin, NotebookPen, Settings, UserPlus } from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { useThingsDone } from '@/features/done/ThingsDoneContext';
import { useJournal } from '@/features/journal/JournalContext';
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
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';

const TABS = ['Memories', 'Saves', 'Journal'] as const;
type Tab = (typeof TABS)[number];

/**
 * Your corner of the app: who you are, then Memories (photo memories and things done, as cards),
 * Saves (your lists) and your private Journal. Settings live in the top bar.
 */
export default function ProfileScreen() {
  const { prefs } = usePrefs();
  const { memories } = useMemories();
  const { doneItems } = useThingsDone();
  const { listIds } = useMyList();
  const { lists } = useLists();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<Tab>('Memories');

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

  return (
    <Screen
      header={
        <ScreenHeader
          title="Profile"
          right={
            <IconButton
              icon={Settings}
              accessibilityLabel="Settings and privacy"
              onPress={() => router.push('/settings')}
            />
          }
        />
      }
    >
      <LinearGradient colors={[colors.primarySoft, colors.bg]} style={styles.hero}>
        <View>
          <Avatar size={92} />
          <Sparkle size={18} color="sparkleGold" style={styles.sparkleA} />
          <Sparkle size={11} color="sparkleCoral" style={styles.sparkleB} />
        </View>
        <AppText style={styles.name}>Guest</AppText>
        <Tappable
          onPress={() => router.push('/area')}
          accessibilityRole="link"
          accessibilityLabel={prefs.area ? `Around ${prefs.area}. Change area` : 'Set your area'}
          hitSlop={8}
          style={styles.area}
        >
          <MapPin size={14} color={colors.textSecondary} strokeWidth={layout.iconStroke} />
          <AppText color="textSecondary" numberOfLines={1} style={styles.shrink}>
            {prefs.area ?? 'Set your area'}
          </AppText>
          {prefs.area && (
            <AppText variant="link" color="primaryInk">
              Change
            </AppText>
          )}
        </Tappable>

        <View style={styles.stats}>
          <Stat value={memories.length} label="Memories" onPress={() => setTab('Memories')} />
          <View style={styles.statDivider} />
          <Stat value={doneItems.length} label="Done" onPress={() => setTab('Memories')} />
          <View style={styles.statDivider} />
          <Stat value={saves} label="Saves" onPress={() => setTab('Saves')} />
        </View>

        <Button
          label="Make a free account"
          icon={UserPlus}
          fullWidth
          onPress={() => router.push({ pathname: '/soon', params: { title: 'Sign up' } })}
        />
        <AppText variant="small" color="textSecondary" align="center">
          Add friends to plans and memories, and keep everything safe across phones.
        </AppText>
      </LinearGradient>

      <Segmented options={[...TABS]} value={tab} onChange={setTab} />

      {tab === 'Memories' && <MemoriesTab moments={moments} cardWidth={cardWidth} />}
      {tab === 'Saves' && <SavesTab cardWidth={cardWidth} />}
      {tab === 'Journal' && <JournalTab />}
    </Screen>
  );
}

function Stat({ value, label, onPress }: { value: number; label: string; onPress: () => void }) {
  return (
    <Tappable onPress={onPress} accessibilityLabel={`${value} ${label}`} style={styles.stat}>
      <AppText style={styles.statValue}>{value}</AppText>
      <AppText variant="meta" color="textSecondary">
        {label}
      </AppText>
    </Tappable>
  );
}

function MemoriesTab({ moments, cardWidth }: { moments: Moment[]; cardWidth: number }) {
  const gate = useSignUpGate();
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
            style={{ width: cardWidth, gap: 4 }}
          >
            <View style={[styles.listCover, shadows.card, { height: cardWidth }]}>
              {cover ? (
                <Image
                  source={seedImages[cover.image]}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                />
              ) : (
                <ListPlus size={26} color={colors.dotInactive} strokeWidth={1.6} />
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
  const recent = entries.slice(0, 3);

  return (
    <View style={styles.journal}>
      <View style={styles.privateRow}>
        <Lock size={14} color={colors.textSecondary} strokeWidth={layout.iconStroke} />
        <AppText variant="small" color="textSecondary">
          Just for you. Your journal is never shared.
        </AppText>
      </View>
      {recent.map((e) => (
        <Card key={e.id} style={styles.entry}>
          <AppText variant="meta" color="textSecondary">
            {friendlyDateTime(e.createdAt)}
          </AppText>
          <AppText numberOfLines={3}>{e.body}</AppText>
        </Card>
      ))}
      <Button
        label={entries.length ? 'Open your journal' : 'Write your first entry'}
        icon={NotebookPen}
        variant={entries.length ? 'secondary' : 'primary'}
        fullWidth
        onPress={() => router.push('/journal')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
    paddingTop: spacing.lg,
    borderRadius: radii.xl,
  },
  sparkleA: { position: 'absolute', right: -14, top: 4 },
  sparkleB: { position: 'absolute', left: -8, bottom: 10 },
  name: { fontFamily: fonts.display.bold, fontSize: 26, lineHeight: 31, color: colors.text },
  area: { flexDirection: 'row', alignItems: 'center', gap: 4, maxWidth: '100%' },
  shrink: { flexShrink: 1 },
  stats: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    alignItems: 'center',
    marginVertical: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radii.card,
    backgroundColor: colors.white,
    ...shadows.card,
  },
  stat: { flex: 1, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  statValue: { fontFamily: fonts.display.bold, fontSize: 22, lineHeight: 27, color: colors.text },
  statDivider: { width: 1, height: 28, backgroundColor: colors.border },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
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
  privateRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  entry: { gap: 4 },
});
