import { Plus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius, shadows } from '@/shared/theme';
import { Icon } from '@/shared/ui/icon';
import { Text } from '@/shared/ui/text';

import { moodLabel, type Mood } from '../mood-label';

const BUBBLE_SIZE = 26;

type MoodEmojiProps = {
  mood: Mood | null | undefined;
  editable?: boolean;
};

export function MoodEmoji({ mood, editable = false }: MoodEmojiProps) {
  const hasMood = moodLabel(mood) !== null;
  if (!hasMood && !editable) return null;

  return (
    <View style={styles.bubble}>
      {hasMood ? (
        <Text style={styles.emoji}>{mood?.mood_emoji || '💬'}</Text>
      ) : (
        <Icon icon={Plus} size={BUBBLE_SIZE * 0.6} color={colors.primary} strokeWidth={2.6} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    width: BUBBLE_SIZE,
    height: BUBBLE_SIZE,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  emoji: {
    fontSize: BUBBLE_SIZE * 0.58,
    lineHeight: BUBBLE_SIZE * 0.8,
  },
});
