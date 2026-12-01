import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { colors, fonts, radii, spacing } from '@/theme';

import { AppText } from './AppText';
import { UserPlus, X } from './icons';
import { Tappable } from './Tappable';

const TINTS = [colors.soft, colors.primarySoft, colors.highlight, colors.surface];

const initials = (name: string) =>
  name
    .replace(/^@/, '')
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('') || '?';

/** Round initials avatar for a person typed in by name or @handle. */
export function PersonBubble({ name, size = 32 }: { name: string; size?: number }) {
  const tint = TINTS[name.length % TINTS.length];
  return (
    <View
      style={[
        styles.bubble,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: tint },
      ]}
      accessible
      accessibilityLabel={name}
    >
      <AppText variant="label" style={{ fontSize: Math.max(11, size * 0.36) }}>
        {initials(name)}
      </AppText>
    </View>
  );
}

/** Overlapping stack of people, with "+N" when there are more than `max`. */
export function PeopleStack({
  people,
  max = 3,
  size = 32,
}: {
  people: string[];
  max?: number;
  size?: number;
}) {
  if (people.length === 0) return null;
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <View style={styles.stack} accessible accessibilityLabel={`With ${people.join(', ')}`}>
      {shown.map((p, i) => (
        <View key={p} style={{ marginLeft: i === 0 ? 0 : -size * 0.3 }}>
          <PersonBubble name={p} size={size} />
        </View>
      ))}
      {extra > 0 && (
        <View
          style={[
            styles.bubble,
            styles.more,
            { width: size, height: size, borderRadius: size / 2, marginLeft: -size * 0.3 },
          ]}
        >
          <AppText variant="label" color="white">
            +{extra}
          </AppText>
        </View>
      )}
    </View>
  );
}

/**
 * Add people by name or @handle. Until accounts exist these are just labels; with Supabase
 * the field will search real @handles.
 */
export function PeoplePicker({
  people,
  onChange,
  label = 'Who’s coming?',
}: {
  people: string[];
  onChange: (people: string[]) => void;
  label?: string;
}) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const name = draft.trim();
    if (!name || people.some((p) => p.toLowerCase() === name.toLowerCase())) return setDraft('');
    onChange([...people, name]);
    setDraft('');
  };

  return (
    <View style={styles.picker}>
      <AppText variant="label">{label}</AppText>
      <View style={styles.inputRow}>
        <UserPlus size={18} color={colors.textSecondary} strokeWidth={1.8} />
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={add}
          placeholder="Add a name or @handle"
          placeholderTextColor={colors.textSecondary}
          returnKeyType="done"
          style={styles.input}
          accessibilityLabel="Add a person by name or @handle"
        />
        {draft.trim().length > 0 && (
          <Tappable onPress={add} accessibilityLabel="Add person" hitSlop={10}>
            <AppText variant="link" color="primaryInk">
              Add
            </AppText>
          </Tappable>
        )}
      </View>
      {people.length > 0 && (
        <View style={styles.chips}>
          {people.map((p) => (
            <View key={p} style={styles.chip}>
              <PersonBubble name={p} size={24} />
              <AppText variant="small">{p}</AppText>
              <Tappable
                onPress={() => onChange(people.filter((x) => x !== p))}
                accessibilityLabel={`Remove ${p}`}
                hitSlop={10}
              >
                <X size={14} color={colors.textSecondary} strokeWidth={2} />
              </Tappable>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  more: { backgroundColor: colors.primary },
  stack: { flexDirection: 'row', alignItems: 'center' },
  picker: { gap: spacing.xs },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 48,
    paddingHorizontal: spacing.md - 2,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.borderInput,
  },
  input: {
    flex: 1,
    fontFamily: fonts.body.medium,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 10,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 4,
    paddingRight: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
});
