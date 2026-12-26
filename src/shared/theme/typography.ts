export const fonts = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
  hand: 'Caveat_600SemiBold',
  handBold: 'Caveat_700Bold',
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
    fontSize: 23,
    lineHeight: 25,
  },
  noteBody: {
    fontFamily: fonts.hand,
    fontSize: 18,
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
  emojiReaction: {
    fontFamily: fonts.regular,
    fontSize: 22,
    lineHeight: 28,
  },
  emojiNudge: {
    fontFamily: fonts.regular,
    fontSize: 21,
    lineHeight: 28,
  },
  dateMonth: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.6,
  },
  dateDay: {
    fontFamily: fonts.extrabold,
    fontSize: 22,
    lineHeight: 26,
  },
  code: {
    fontFamily: fonts.extrabold,
    fontSize: 24,
    lineHeight: 30,
  },
  codeInput: {
    fontFamily: fonts.extrabold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: 10,
  },
  tabLabel: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 14,
  },
} as const;
