import type { TextStyle } from 'react-native';

import { Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';
import {
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';

/** Passed to useFonts() in the root layout. Keys become the fontFamily names. */
export const fontAssets = {
  Fraunces_600SemiBold,
  Fraunces_700Bold,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
};

export const fonts = {
  display: { semibold: 'Fraunces_600SemiBold', bold: 'Fraunces_700Bold' },
  body: {
    medium: 'Nunito_500Medium',
    semibold: 'Nunito_600SemiBold',
    bold: 'Nunito_700Bold',
    extrabold: 'Nunito_800ExtraBold',
  },
} as const;

// Real-device sizes from the brief: title 28, section 20, card title 15, body 14, meta 12 (never smaller).
export const textVariants = {
  title: { fontFamily: fonts.display.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  section: { fontFamily: fonts.display.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  wordmark: { fontFamily: fonts.display.bold, fontSize: 21, lineHeight: 26, letterSpacing: -0.4 },
  collection: { fontFamily: fonts.display.bold, fontSize: 17, lineHeight: 21 },
  cardTitle: { fontFamily: fonts.body.extrabold, fontSize: 15, lineHeight: 20 },
  body: { fontFamily: fonts.body.medium, fontSize: 14, lineHeight: 20 },
  bodyStrong: { fontFamily: fonts.body.bold, fontSize: 14, lineHeight: 20 },
  small: { fontFamily: fonts.body.medium, fontSize: 13, lineHeight: 18 },
  meta: { fontFamily: fonts.body.semibold, fontSize: 12, lineHeight: 16 },
  label: { fontFamily: fonts.body.extrabold, fontSize: 12, lineHeight: 16 },
  button: { fontFamily: fonts.body.extrabold, fontSize: 14, lineHeight: 18 },
  link: { fontFamily: fonts.body.extrabold, fontSize: 13, lineHeight: 18 },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof textVariants;
