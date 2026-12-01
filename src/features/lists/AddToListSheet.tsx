import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Sheet, Tappable, TextField, useToast } from '@/components/ui';
import { Check, ListPlus } from '@/components/ui/icons';
import { useMyList } from '@/features/my-list/MyListContext';
import { colors, layout, radii, spacing } from '@/theme';

import { useLists } from './ListsContext';

/** Pick which bucket lists an activity belongs to, or start a new list with it. */
export function AddToListSheet({
  activityId,
  visible,
  onClose,
}: {
  activityId: string;
  visible: boolean;
  onClose: () => void;
}) {
  const { isInList, toggleInList: toggleMyList } = useMyList();
  const { lists, toggleInList, createList } = useLists();
  const toast = useToast();
  const [newName, setNewName] = useState('');

  const rows = [
    {
      id: 'my-list',
      name: 'My List',
      checked: isInList(activityId),
      toggle: () => toggleMyList(activityId),
    },
    ...lists.map((l) => ({
      id: l.id,
      name: l.name,
      checked: l.activityIds.includes(activityId),
      toggle: () => toggleInList(l.id, activityId),
    })),
  ];

  return (
    <Sheet visible={visible} onClose={onClose} accessibilityLabel="Add to a list">
      <AppText variant="section">Add to a list</AppText>
      <View style={styles.rows}>
        {rows.map((r) => (
          <Tappable
            key={r.id}
            onPress={r.toggle}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: r.checked }}
            accessibilityLabel={r.name}
            style={styles.row}
          >
            <AppText variant={r.checked ? 'bodyStrong' : 'body'} style={styles.flex}>
              {r.name}
            </AppText>
            <View style={[styles.box, r.checked && styles.boxOn]}>
              {r.checked && <Check size={14} color={colors.white} strokeWidth={3} />}
            </View>
          </Tappable>
        ))}
      </View>
      <View style={styles.newRow}>
        <View style={styles.flex}>
          <TextField
            placeholder="New list, e.g. Before I’m 30"
            value={newName}
            onChangeText={setNewName}
            accessibilityLabel="New list name"
          />
        </View>
        <Button
          label="Create"
          icon={ListPlus}
          size="sm"
          disabled={!newName.trim()}
          onPress={() => {
            createList(newName, activityId);
            toast(`Added to “${newName.trim()}”`);
            setNewName('');
          }}
        />
      </View>
      <Button label="Done" variant="outline" fullWidth onPress={onClose} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  rows: { gap: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.minTouch + 4,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.sm,
  },
  flex: { flex: 1 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.borderInput,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  newRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
