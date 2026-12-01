import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { borders, colors, radii, spacing, stickerShadow, type ColorName } from '@/theme';

import { AppText } from './AppText';

type Tone = 'garnet' | 'white' | 'sky' | 'blush';

const toneText: Record<Tone, ColorName> = {
  garnet: 'white',
  white: 'ink',
  sky: 'ink',
  blush: 'ink',
};

type Props = {
  text: string;
  tone?: Tone;
  /** Degrees; keep between -3 and 4. */
  tilt?: number;
  style?: StyleProp<ViewStyle>;
};

/** Little tilted tag like "ON A WHIM" or "TA-DA!". */
export function StickerLabel({ text, tone = 'garnet', tilt = -3, style }: Props) {
  return (
    <View
      style={[
        styles.label,
        { backgroundColor: colors[tone], transform: [{ rotate: `${tilt}deg` }] },
        stickerShadow('sm'),
        style,
      ]}
    >
      <AppText variant="label" color={toneText[tone]}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    alignSelf: 'flex-start',
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 1,
  },
});
