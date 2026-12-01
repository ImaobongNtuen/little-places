// "Little Places · warm & clean" design tokens (mirrors the tokens in the Paper file "LP").
// Screens and components read from here; never hard-code values or add new colours.

export const colors = {
  bg: '#FFFFFF', // every screen
  primary: '#A9D4F7', // light blue: primary fills (buttons, selected chips, active states, FAB) with dark text
  primaryInk: '#1D5E96', // deeper blue: links, icons and text on white (4.5:1+)
  primarySoft: '#E6F2FC', // pale blue surfaces
  garnet: '#852842', // brand only (logo details); UI uses primary/primaryInk
  garnetDeep: '#5D0C20', // logo + wordmark, headings on tinted cards
  garnetCard: '#8E3A44', // primary collection cards
  peach: '#F9E9E0', // quick-action tiles
  lilac: '#ECE1E8', // challenge / highlight cards
  lilacBorder: '#E2D2DC',
  blush: '#EBCEC2', // secondary collection cards, soft fills
  text: '#1E0A0E', // primary text
  textSecondary: '#543F43', // subtitles, metadata
  border: '#F2E8E4', // card borders
  borderInput: '#E6D8D2', // inputs, search
  dotInactive: '#E9C9C4', // carousel dots
  sparkleRed: '#BA0B13', // decorative only
  sparkleGold: '#FFBA42', // decorative only
  notify: '#C50004', // notification dot
  white: '#FFFFFF',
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
} as const;

export const radii = {
  sm: 10,
  card: 14,
  tabBar: 22,
  pill: 999,
} as const;

/** Soft garnet-tinted shadow used by cards and tiles. */
export const shadows = {
  card: { boxShadow: '0px 2px 8px 0px rgba(93, 12, 32, 0.08)' },
  tile: { boxShadow: '0px 2px 8px 0px rgba(93, 12, 32, 0.06)' },
  float: { boxShadow: '0px 6px 20px 0px rgba(93, 12, 32, 0.12)' },
} as const;

export const layout = {
  screenPadding: 20,
  minTouch: 44,
  tabBarHeight: 70,
  tabBarInset: 14,
  iconStroke: 1.7,
} as const;
