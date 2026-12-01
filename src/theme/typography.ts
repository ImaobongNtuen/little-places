import type { TextStyle } from 'react-native';

import {
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
} from '@expo-google-fonts/fredoka';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

/** Passed to useFonts() in the root layout. Keys become the fontFamily names. */
export const fontAssets = {
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
};

export const fonts = {
  heading: {
    medium: 'Fredoka_500Medium',
    semibold: 'Fredoka_600SemiBold',
    bold: 'Fredoka_700Bold',
  },
  body: {
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semibold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
  },
} as const;

export const textVariants = {
  display: { fontFamily: fonts.heading.bold, fontSize: 34, lineHeight: 38 },
  h1: { fontFamily: fonts.heading.bold, fontSize: 28, lineHeight: 32 },
  h2: { fontFamily: fonts.heading.semibold, fontSize: 22, lineHeight: 27 },
  h3: { fontFamily: fonts.heading.semibold, fontSize: 18, lineHeight: 23 },
  body: { fontFamily: fonts.body.regular, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.body.semibold, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: fonts.body.medium, fontSize: 13, lineHeight: 18 },
  label: {
    fontFamily: fonts.heading.semibold,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  button: { fontFamily: fonts.body.bold, fontSize: 16, lineHeight: 20 },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof textVariants;
