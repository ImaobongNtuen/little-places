import { Switch, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, radii, spacing } from '@/theme';

import { AppText } from './AppText';
import { Tappable } from './Tappable';

type TextFieldProps = TextInputProps & { label?: string };

/** Rounded input with an optional label above it. */
export function TextField({ label, style, multiline, ...rest }: TextFieldProps) {
  return (
    <View style={styles.field}>
      {label && <AppText variant="label">{label}</AppText>}
      <TextInput
        placeholderTextColor={colors.textSecondary}
        multiline={multiline}
        style={[styles.input, multiline && styles.multiline, style]}
        accessibilityLabel={label ?? rest.placeholder}
        {...rest}
      />
    </View>
  );
}

type SwitchRowProps = {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
};

export function SwitchRow({ label, description, value, onValueChange }: SwitchRowProps) {
  return (
    <View style={styles.switchRow}>
      <View style={styles.switchText}>
        <AppText variant="bodyStrong">{label}</AppText>
        {description && (
          <AppText variant="small" color="textSecondary">
            {description}
          </AppText>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: colors.primary, false: colors.borderInput }}
        thumbColor={colors.white}
        ios_backgroundColor={colors.borderInput}
        accessibilityLabel={label}
      />
    </View>
  );
}

type SegmentedProps<T extends string> = {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
};

/** Pill segmented control, e.g. To do / Done / Lists. */
export function Segmented<T extends string>({ options, value, onChange }: SegmentedProps<T>) {
  return (
    <View style={styles.segmented} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o === value;
        return (
          <Tappable
            key={o}
            onPress={() => onChange(o)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={o}
            style={[styles.segment, active && styles.segmentActive]}
          >
            <AppText variant={active ? 'label' : 'meta'} color="text">
              {o}
            </AppText>
          </Tappable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  input: {
    minHeight: 48,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.borderInput,
    paddingHorizontal: spacing.md - 2,
    paddingVertical: spacing.sm,
    fontFamily: fonts.body.medium,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.white,
  },
  multiline: { minHeight: 120, textAlignVertical: 'top' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 56,
    paddingVertical: spacing.xs,
  },
  switchText: { flex: 1, gap: 2 },
  segmented: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
  segment: {
    flex: 1,
    height: 36,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: colors.white,
    boxShadow: '0px 1px 4px 0px rgba(20, 36, 59, 0.12)',
  },
});
