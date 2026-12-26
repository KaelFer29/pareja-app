import { radius, shadows } from '@/shared/theme';

export const sheetStyle = {
  borderRadius: radius.sm / 2,
  borderBottomRightRadius: radius.xl,
  ...shadows.paper,
} as const;
