import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { Text } from '@/shared/ui/text';
import { formatDayShort, formatDayWithoutYear, toChileDate } from '@/shared/utils/date';
import { withGlyphRoom } from '@/shared/utils/handwriting';

import type { Photo } from '../types';

type PhotoCaptionProps = {
  photo: Photo;
  isLarge?: boolean;
  numberOfLines?: number;
};

export function PhotoCaption({ photo, isLarge = false, numberOfLines }: PhotoCaptionProps) {
  const day = toChileDate(photo.created_at);
  const caption = photo.caption?.trim();

  return (
    <View style={[styles.caption, isLarge && styles.inline]}>
      <Text
        variant={isLarge ? 'handCaptionLarge' : 'handCaption'}
        numberOfLines={numberOfLines}
        style={isLarge && styles.flexible}
      >
        {withGlyphRoom(caption || formatDayWithoutYear(day))}
      </Text>
      {caption ? (
        <Text variant="badge" tone="accent" numberOfLines={1} style={styles.date}>
          {formatDayShort(day)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  caption: {
    paddingTop: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  flexible: {
    flexShrink: 1,
  },
  date: {
    flexShrink: 0,
  },
});
