// "Little Places · Sky" design tokens: a clean, standard iOS feel — white, a pale-blue wash,
// navy pills for primary actions and a bright blue accent.
// Screens and components read from here; never hard-code values or add new colours.

export const colors = {
  bg: '#FFFFFF', // every screen
  primary: '#14243B', // navy pill: primary buttons, selected chips, active tab, today — WHITE text on it
  primaryInk: '#1F5C8F', // blue links and icons on white (4.5:1+)
  accent: '#4A8FE7', // bright blue: outing dots, location, rings, progress
  primarySoft: '#EAF2FD', // pale blue wash (top of Home, map backdrop, segmented track)
  deep: '#173A5E', // navy: logo pin + wordmark, headings on tinted cards, strong collection cards
  surface: '#F4F6FA', // neutral cool surfaces: tiles, photo placeholders, inputs
  highlight: '#EEF3F9', // challenge / highlight cards
  highlightBorder: '#DEE7F1',
  soft: '#DCEAF7', // secondary collection cards, soft fills
  text: '#15202B', // primary text
  textSecondary: '#4E5C6A', // subtitles, metadata
  border: '#E7ECF1', // card borders
  borderInput: '#D5DEE7', // inputs, search
  dotInactive: '#C7D6E4', // carousel dots
  sparkleCoral: '#E8806F', // decorative only
  sparkleGold: '#F2B544', // decorative only — the one warm accent
  notify: '#D64545', // notification dot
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
  xl: 24,
  pill: 999,
} as const;

/** Soft navy-tinted shadows used by cards, tiles and floating elements. */
export const shadows = {
  card: { boxShadow: '0px 2px 8px 0px rgba(23, 58, 94, 0.08)' },
  tile: { boxShadow: '0px 2px 8px 0px rgba(23, 58, 94, 0.06)' },
  float: { boxShadow: '0px 6px 20px 0px rgba(23, 58, 94, 0.12)' },
} as const;

export const layout = {
  screenPadding: 20,
  minTouch: 44,
  /** Side gap for floating sheets (e.g. the Plan map card). */
  sheetInset: 14,
  iconStroke: 1.7,
} as const;
