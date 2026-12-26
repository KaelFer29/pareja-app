import { StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '@/shared/theme';
import { Text } from '@/shared/ui/text';

import { useReactions } from '../hooks';
import type { ReactionTarget } from '../types';

const STICKER_SIZE = 46;
const TILTS = ['-9deg', '8deg'];

export function ReactionStickers({ target }: { target: ReactionTarget }) {
  const { data: reactions = [] } = useReactions(target);

  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={styles.stickers}
    >
      {reactions.map(({ user_id, emoji }, index) => (
        <View
          key={user_id}
          style={[styles.sticker, { transform: [{ rotate: TILTS[index % TILTS.length] }] }]}
        >
          <Text variant="emoji">{emoji}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stickers: {
    flexDirection: 'row',
  },
  sticker: {
    width: STICKER_SIZE,
    height: STICKER_SIZE,
    marginLeft: -spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    ...shadows.floating,
  },
});
