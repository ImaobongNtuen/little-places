import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  AppText,
  Button,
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
  Trash2,
  type LucideIcon,
} from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import { useAuth } from '@/features/auth/AuthContext';
import { handleProblem, normalizeHandle } from '@/features/auth/handle';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { useThingsDone, type DoneItem } from '@/features/done/ThingsDoneContext';
import { useJournal } from '@/features/journal/JournalContext';
import { NoteCard } from '@/features/journal/NoteCard';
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
import { displayBioLink, normalizeBioLink } from '@/features/profile/bioLink';
import { ProfileHero } from '@/features/profile/ProfileHero';
import { pickAndCompressPhoto } from '@/lib/photos';
import { colors, layout, radii, spacing } from '@/theme';

const BIO_MAX = 150;

type Tab = 'memories' | 'saves' | 'journal';
const TABS: { key: Tab; icon: LucideIcon; label: string }[] = [
  { key: 'memories', icon: LayoutGrid, label: 'Memories and things done' },
  { key: 'saves', icon: Bookmark, label: 'Saves' },
  { key: 'journal', icon: NotebookPen, label: 'Journal (private)' },
];

/**
 * Social profile: cover photo + big photo, name, bio (with one link) and tags; then three icon
 * tabs: memories and things done (as cards), saves (lists) and the private journal (sticky notes).
 */
export default function ProfileScreen() {
  const { prefs, updatePrefs } = usePrefs();
  const { memories } = useMemories();
  const { doneItems } = useThingsDone();
  const { width } = useWindowDimensions();
  const bottom = useTabBarClearance();
  const toast = useToast();
  const gate = useSignUpGate();
  const [tab, setTab] = useState<Tab>('memories');
  const [bioOpen, setBioOpen] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [linkDraft, setLinkDraft] = useState('');
  const [nameDraft, setNameDraft] = useState('');
  const [handleDraft, setHandleDraft] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const auth = useAuth();
  const bio = prefs.bio?.trim() ?? '';
  const bioLink = prefs.bioLink ? normalizeBioLink(prefs.bioLink) : null;

  const moments = useMemo<Moment[]>(
    () =>
      [
        ...memories.map((memory) => ({ kind: 'memory' as const, memory })),
        ...doneItems.map((item) => ({ kind: 'done' as const, item })),
      ].sort((a, b) => momentDate(b).localeCompare(momentDate(a))),
    [memories, doneItems],
  );
  const cardWidth = (width - layout.screenPadding * 2 - spacing.sm) / 2;

  const editProfile = () => {
    setNameDraft(auth.profile?.display_name ?? '');
    setHandleDraft(auth.profile?.handle ?? '');
    setBioDraft(bio);
    setLinkDraft(bioLink ? displayBioLink(bioLink) : '');
    setBioOpen(true);
  };

  const saveProfile = async () => {
    const link = linkDraft.trim() ? normalizeBioLink(linkDraft) : null;
    if (linkDraft.trim() && !link) {
      toast('That link doesn’t look right. Try something like instagram.com/you');
      return;
    }
    if (auth.session) {
      const problem = handleProblem(handleDraft);
      if (!nameDraft.trim()) return toast('Add your name');
      if (problem) return toast(`@handle: ${problem}`);
      setSavingProfile(true);
      const res = await auth.saveProfile({
        display_name: nameDraft.trim(),
        handle: normalizeHandle(handleDraft),
        bio: bioDraft.trim() || null,
      });
      setSavingProfile(false);
      if (!res.ok) return toast(res.error);
    }
    updatePrefs({ bio: bioDraft.trim(), bioLink: link ?? '' });
    setBioOpen(false);
    toast('Profile saved');
  };

  const changeCover = () =>
    gate(async () => {
      const result = await pickAndCompressPhoto([16, 9]);
      if (result.status === 'picked') updatePrefs({ coverUri: result.uri });
      else if (result.status === 'denied') toast('Allow photo access in Settings to add a cover');
      else if (result.status === 'error') toast('Couldn’t add that photo. Try another?');
    });

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: bottom }}
        showsVerticalScrollIndicator={false}
      >
        <ProfileHero
          name={auth.profile?.display_name || 'Guest'}
          handle={auth.profile?.handle ?? null}
          signedIn={!!auth.session}
          bio={bio}
          bioLink={bioLink}
          area={prefs.area}
          interests={prefs.interests}
          coverUri={prefs.coverUri ?? null}
          onEditProfile={editProfile}
          onChangeCover={changeCover}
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
          {tab === 'journal' && <JournalTab cardWidth={cardWidth} />}
        </View>
      </ScrollView>

      <Sheet visible={bioOpen} onClose={() => setBioOpen(false)} accessibilityLabel="Edit profile">
        <AppText variant="section">Edit profile</AppText>
        {auth.session && (
          <>
            <TextField
              label="Name"
              placeholder="e.g. Ada Obi"
              value={nameDraft}
              onChangeText={setNameDraft}
              maxLength={40}
              autoCapitalize="words"
            />
            <TextField
              label="@handle"
              placeholder="e.g. ada.obi"
              value={handleDraft}
              onChangeText={(t) => setHandleDraft(normalizeHandle(t))}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={21}
            />
          </>
        )}
        <TextField
          label="Bio"
          placeholder="e.g. Sunset chaser. Always up for karaoke."
          value={bioDraft}
          onChangeText={setBioDraft}
          maxLength={BIO_MAX}
          multiline
          autoFocus={!auth.session}
        />
        <AppText variant="meta" color="textSecondary" align="right">
          {bioDraft.length}/{BIO_MAX}
        </AppText>
        <TextField
          label="Link (optional)"
          placeholder="e.g. instagram.com/you"
          value={linkDraft}
          onChangeText={setLinkDraft}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
        <Button
          label={savingProfile ? 'Saving…' : 'Save'}
          fullWidth
          disabled={savingProfile}
          onPress={saveProfile}
        />
      </Sheet>
    </View>
  );
}

function MemoriesTab({ moments, cardWidth }: { moments: Moment[]; cardWidth: number }) {
  const gate = useSignUpGate();
  const { entries } = useJournal();
  const journaled = useMemo(() => new Set(entries.map((e) => e.memoryId)), [entries]);
  const { removeDone } = useThingsDone();
  const toast = useToast();
  const [open, setOpen] = useState<DoneItem | null>(null);
  const [confirm, setConfirm] = useState(false);
  const log = () => gate(() => router.push('/memories/new'));
  const close = () => {
    setOpen(null);
    setConfirm(false);
  };

  if (moments.length === 0) return <EmptyMemories onStart={log} />;
  const firstStop = open?.activityIds[0];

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
            onPress={() => setOpen(m.item)}
          />
        ),
      )}

      <Sheet visible={!!open} onClose={close} accessibilityLabel={open?.title ?? 'Done'}>
        {open && (
          <>
            <AppText variant="label" color="primaryInk">
              Done · {friendlyDateTime(open.doneAt)}
            </AppText>
            <AppText variant="section">{open.title}</AppText>
            {open.people.length > 0 && (
              <AppText color="textSecondary">With {open.people.join(', ')}</AppText>
            )}
            {firstStop && !confirm && (
              <Button
                label="Do it again"
                variant="secondary"
                fullWidth
                onPress={() => {
                  close();
                  router.push(`/activity/${firstStop}`);
                }}
              />
            )}
            <Button
              label={confirm ? 'Yes, remove it' : 'Remove from Done'}
              icon={Trash2}
              variant={confirm ? 'primary' : 'secondary'}
              fullWidth
              onPress={() => {
                if (!confirm) return setConfirm(true);
                removeDone(open.id);
                close();
                toast('Removed');
              }}
            />
            {confirm && (
              <Button
                label="Keep it"
                variant="secondary"
                fullWidth
                onPress={() => setConfirm(false)}
              />
            )}
          </>
        )}
      </Sheet>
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

function JournalTab({ cardWidth }: { cardWidth: number }) {
  const { entries } = useJournal();
  const { getMemory } = useMemories();

  return (
    <View style={styles.journal}>
      <View style={styles.inline}>
        <Lock size={14} color={colors.textSecondary} strokeWidth={layout.iconStroke} />
        <AppText variant="small" color="textSecondary">
          Just for you. Tag a note to an outing from any memory.
        </AppText>
      </View>
      <View style={styles.grid}>
        {entries.map((e, i) => {
          const outing = e.memoryId ? getMemory(e.memoryId) : undefined;
          return (
            <NoteCard
              key={e.id}
              label={friendlyDateTime(e.createdAt)}
              title={outing?.title ?? e.prompt ?? 'A little note'}
              body={e.body}
              tone={i}
              width={cardWidth}
              onPress={() => router.push(`/journal/${e.id}`)}
            />
          );
        })}
      </View>
      <Button
        label={entries.length ? 'Write a note' : 'Write your first note'}
        icon={NotebookPen}
        variant={entries.length ? 'secondary' : 'primary'}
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
});
