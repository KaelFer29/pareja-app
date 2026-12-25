export const colors = {
  background: '#FFFAF7',
  surface: '#FFFFFF',
  surfaceMuted: '#F7F0EB',
  primary: '#D0668A',
  primaryPressed: '#B9557A',
  primarySoft: '#FBE9EF',
  heart: '#E0668C',
  primaryText: '#FFFFFF',
  accent: '#7A5242',
  accentSoft: '#F2E7E0',
  text: '#3A2A23',
  textMuted: '#937E73',
  border: '#EFE4DD',
  streak: '#E8742C',
  streakSoft: '#FFEEDD',
  danger: '#C2453D',
  dangerSoft: '#FBEAE8',
  shadow: '#5C3D2E',
  overlay: 'rgba(58, 42, 35, 0.45)',
  photoBackdrop: '#000000',
  tape: 'rgba(255, 255, 255, 0.55)',
  wideTape: 'rgba(255, 255, 255, 0.6)',
  viewerBackdrop: 'rgba(30, 20, 16, 0.92)',
  photoFadeStart: 'rgba(58, 42, 35, 0)',
  photoFadeEnd: 'rgba(58, 42, 35, 0.72)',
  photoMeta: 'rgba(255, 255, 255, 0.85)',
} as const;

export const fonts = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
  hand: 'Caveat_600SemiBold',
  handBold: 'Caveat_700Bold',
} as const;

export const noteColors = {
  yellow: { paper: '#FFF1B8', ink: '#7A5A12' },
  pink: { paper: '#FFDCE7', ink: '#9A3D5E' },
  peach: { paper: '#FFE2CF', ink: '#94502A' },
  mint: { paper: '#D8F1E2', ink: '#2F6B4B' },
  lilac: { paper: '#E7DFFA', ink: '#5B4596' },
  sky: { paper: '#D9ECFB', ink: '#2F5F86' },
} as const;

export type NoteColor = keyof typeof noteColors;

export type Swatch = { strong: string; soft: string };

export const personColors = {
  brown: { strong: colors.accent, soft: colors.accentSoft },
  pink: { strong: colors.primary, soft: colors.primarySoft },
  sage: { strong: '#6E9B78', soft: '#E4F0E6' },
  sky: { strong: '#5B8CC0', soft: '#E3EDF8' },
  lilac: { strong: '#8C6CC0', soft: '#EEE7F8' },
  mustard: { strong: '#B98A1E', soft: '#F8EFD6' },
} as const satisfies Record<string, Swatch>;

export type PersonColor = keyof typeof personColors;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  hairline: 2,
  paper: 4,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const shadows = {
  card: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.07,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  floating: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.2,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  paper: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
} as const;

export const typography = {
  display: {
    fontFamily: fonts.extrabold,
    fontSize: 52,
    lineHeight: 60,
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 28,
    lineHeight: 36,
  },
  heading: {
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 26,
  },
  headerTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 23,
  },
  bodyStrong: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 23,
  },
  caption: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
  captionStrong: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 18,
  },
  kicker: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 23,
  },
  badge: {
    fontFamily: fonts.extrabold,
    fontSize: 12,
    lineHeight: 16,
  },
  badgeLarge: {
    fontFamily: fonts.extrabold,
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  emoji: {
    fontSize: 26,
    lineHeight: 32,
  },
  emojiSmall: {
    fontSize: 16,
    lineHeight: 20,
  },
  dayNumber: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 20,
  },
  tag: {
    fontFamily: fonts.extrabold,
    fontSize: 11,
    lineHeight: 15,
  },
  marker: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 15,
  },
  micro: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 15,
  },
  handHeading: {
    fontFamily: fonts.handBold,
    fontSize: 26,
    lineHeight: 30,
  },
  handCaption: {
    fontFamily: fonts.hand,
    fontSize: 20,
    lineHeight: 28,
  },
  handCaptionLarge: {
    fontFamily: fonts.hand,
    fontSize: 26,
    lineHeight: 34,
  },
  noteTitle: {
    fontFamily: fonts.handBold,
    fontSize: 20,
    lineHeight: 24,
  },
  noteBody: {
    fontFamily: fonts.hand,
    fontSize: 17,
    lineHeight: 21,
  },
  noteEditorTitle: {
    fontFamily: fonts.handBold,
    fontSize: 30,
    lineHeight: 36,
  },
  noteEditorBody: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 25,
  },
} as const;
