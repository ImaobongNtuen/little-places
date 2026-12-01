// "Sticker Sky" design tokens. Screens and components read from here; never hard-code values.

export const colors = {
  sky: '#BDE0FF', // primary: hero cards, active tab, selected chips, main CTAs
  cloud: '#DDEEFF', // secondary surfaces, soft circles
  mist: '#F1F8FF', // app background
  white: '#FFFFFF', // cards
  garnet: '#51000E', // accent only: hearts, badges, sparkles, FABs, small labels
  blush: '#F7E1E5', // soft accent surface (food, memories)
  ink: '#1B1416', // primary text, outlines, dark buttons
  stone: '#5E5557', // secondary text
} as const;

export type ColorName = keyof typeof colors;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 18,
  md: 22,
  lg: 26,
  xl: 30,
  pill: 999,
} as const;

export const borders = {
  width: 2,
  color: colors.ink,
} as const;

/** Hard, blur-free ink shadow offsets (px). */
export const shadowOffsets = {
  sm: 3,
  md: 4,
  lg: 5,
} as const;

export type ShadowSize = keyof typeof shadowOffsets;

/** Static sticker shadow for non-pressable elements (cards, labels). */
export function stickerShadow(size: ShadowSize = 'md') {
  const o = shadowOffsets[size];
  return { boxShadow: `${o}px ${o}px 0px 0px ${colors.ink}` } as const;
}

export const layout = {
  screenPadding: 20,
  minTouch: 44,
  tabBarHeight: 68,
  tabBarInset: 12,
};

export const motion = {
  pressDepth: 2, // px the face moves toward its shadow on press
  pressSpring: { damping: 18, stiffness: 420, mass: 0.6 },
  popSpring: { damping: 9, stiffness: 260, mass: 0.7 },
} as const;
