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
  tapePattern: 'rgba(255, 255, 255, 0.45)',
  albumPage: '#EADCD1',
  albumDanger: '#A93A33',
  photoCount: 'rgba(58, 42, 35, 0.82)',
  viewerBackdrop: 'rgba(30, 20, 16, 0.92)',
  photoFadeStart: 'rgba(58, 42, 35, 0)',
  photoFadeEnd: 'rgba(58, 42, 35, 0.72)',
  photoMeta: 'rgba(255, 255, 255, 0.85)',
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
