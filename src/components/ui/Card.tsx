import { StyleSheet, View, type ViewProps } from 'react-native';

import { borders, colors, radii, spacing, stickerShadow, type ShadowSize } from '@/theme';

type Tone = 'white' | 'sky' | 'cloud' | 'blush';

type Props = ViewProps & {
  tone?: Tone;
  shadow?: ShadowSize | 'none';
  padded?: boolean;
};

/** Static sticker surface. For tappable cards, wrap content in StickerPressable instead. */
export function Card({ tone = 'white', shadow = 'md', padded = true, style, ...rest }: Props) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors[tone] },
        padded && styles.padded,
        shadow !== 'none' && stickerShadow(shadow),
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.lg,
  },
  padded: { padding: spacing.lg },
});
