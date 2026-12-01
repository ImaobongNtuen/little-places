import { Text, type TextProps } from 'react-native';

import { colors, textVariants, type ColorName, type TextVariant } from '@/theme';

type Props = TextProps & {
  variant?: TextVariant;
  color?: ColorName;
  align?: 'left' | 'center' | 'right';
};

/** All text in the app goes through this, so fonts and colours stay on-token. */
export function AppText({ variant = 'body', color = 'text', align, style, ...rest }: Props) {
  return (
    <Text
      style={[
        textVariants[variant],
        { color: colors[color] },
        align && { textAlign: align },
        style,
      ]}
      maxFontSizeMultiplier={1.6}
      {...rest}
    />
  );
}
