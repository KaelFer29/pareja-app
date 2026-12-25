import { fonts } from './typography';

export const widgetTypography = {
  name: { fontFamily: fonts.extrabold, fontSize: 18 },
  heading: { fontFamily: fonts.extrabold, fontSize: 14 },
  action: { fontFamily: fonts.extrabold, fontSize: 12 },
  tag: { fontFamily: fonts.extrabold, fontSize: 10 },
  title: { fontFamily: fonts.bold, fontSize: 14 },
  item: { fontFamily: fonts.bold, fontSize: 13 },
  label: { fontFamily: fonts.bold, fontSize: 12 },
  overline: { fontFamily: fonts.bold, fontSize: 11, letterSpacing: 0.1 },
  bodyLarge: { fontFamily: fonts.semibold, fontSize: 13 },
  body: { fontFamily: fonts.semibold, fontSize: 12 },
  detail: { fontFamily: fonts.semibold, fontSize: 11 },
  dayLarge: { fontFamily: fonts.extrabold, fontSize: 17 },
  day: { fontFamily: fonts.extrabold, fontSize: 15 },
  daySmall: { fontFamily: fonts.extrabold, fontSize: 14 },
  monthLarge: { fontFamily: fonts.bold, fontSize: 9 },
  month: { fontFamily: fonts.bold, fontSize: 8 },
} as const;

export const widgetSpacing = {
  xxs: 2,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  xxl: 14,
  message: 16,
  fade: 28,
  fadeCompact: 18,
  captionCompact: 9,
} as const;

export const widgetRadius = {
  tile: 12,
  tileLarge: 14,
  card: 18,
  frame: 24,
  frameSlim: 32,
} as const;

export const widgetChips = {
  tag: { paddingHorizontal: 5, paddingVertical: 2, borderRadius: 8 },
  count: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  bubble: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  button: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
} as const;
