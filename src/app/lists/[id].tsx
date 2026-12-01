import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  BackButton,
  Button,
  EmptyState,
  IconButton,
  Screen,
  ScreenHeader,
  Sheet,
  TextField,
} from '@/components/ui';
import { Pencil, Plus, Trash2, X } from '@/components/ui/icons';
import { getActivity } from '@/data/seed/activities';
import { ActivityRow } from '@/features/activities/ActivityRow';
import { useLists } from '@/features/lists/ListsContext';
import { colors, fonts, spacing } from '@/theme';

/** One of your own bucket lists. Private to you. */
export default function ListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getList, renameList, removeList, toggleInList } = useLists();
  const list = id ? getList(id) : undefined;
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(list?.name ?? '');

  if (!list) {
    return (
      <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
        <EmptyState
          title="This list’s gone"
          body="It may have been deleted."
          actionLabel="Back to Profile"
          onAction={() => router.navigate('/profile')}
        />
      </Screen>
    );
  }

  const items = list.activityIds.map(getActivity).filter((a) => a !== undefined);

  return (
    <Screen
      withTabBar={false}
      header={
        <ScreenHeader
          left={<BackButton />}
          right={
            <IconButton
              icon={Pencil}
              accessibilityLabel="Rename or delete list"
              onPress={() => setEditOpen(true)}
            />
          }
        />
      }
    >
      <View style={styles.head}>
        <AppText style={styles.title}>{list.name}</AppText>
        <AppText color="textSecondary">Private to you</AppText>
      </View>

      {items.length === 0 ? (
        <EmptyState
          title="An empty list, full of potential"
          body="Tap the + on anything that looks fun to add it here."
          actionLabel="Find ideas"
          onAction={() => router.push('/activities')}
        />
      ) : (
        <View>
          {items.map((a) => (
            <ActivityRow
              key={a.id}
              activity={a}
              onPress={() => router.push(`/activity/${a.id}`)}
              trailing={
                <IconButton
                  icon={X}
                  appearance="plain"
                  size={32}
                  accessibilityLabel={`Remove ${a.title}`}
                  onPress={() => toggleInList(list.id, a.id)}
                />
              }
            />
          ))}
          <Button
            label="Add more"
            icon={Plus}
            variant="outline"
            size="sm"
            onPress={() => router.push('/activities')}
            style={styles.more}
          />
        </View>
      )}

      <Sheet visible={editOpen} onClose={() => setEditOpen(false)} accessibilityLabel="Edit list">
        <AppText variant="section">Edit list</AppText>
        <TextField value={name} onChangeText={setName} accessibilityLabel="List name" />
        <Button
          label="Save name"
          fullWidth
          disabled={!name.trim()}
          onPress={() => {
            renameList(list.id, name);
            setEditOpen(false);
          }}
        />
        <Button
          label="Delete list"
          icon={Trash2}
          variant="outline"
          fullWidth
          onPress={() => {
            removeList(list.id);
            setEditOpen(false);
            router.back();
          }}
        />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: 4 },
  title: { fontFamily: fonts.display.bold, fontSize: 30, lineHeight: 35, color: colors.text },
  more: { marginTop: spacing.sm },
});
