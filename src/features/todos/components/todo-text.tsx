import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, type StyleProp, type TextStyle } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { Text } from '@/shared/ui/text';

type TodoTextProps = {
  content: string;
  textStyle?: StyleProp<TextStyle>;
  onLongPress?: () => void;
};

function singleLine(content: string) {
  return content.replace(/\s+/g, ' ').trim();
}

export function TodoText({ content, textStyle, onLongPress }: TodoTextProps) {
  const [expanded, setExpanded] = useState(false);
  const text = singleLine(content);
  const toggle = () => setExpanded(!expanded);

  if (!expanded) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={text}
        accessibilityHint="Muestra el texto completo"
        onPress={toggle}
        onLongPress={onLongPress}
        style={styles.collapsed}
      >
        <Text variant="bodyStrong" numberOfLines={1} ellipsizeMode="tail" style={textStyle}>
          {text}
        </Text>
      </Pressable>
    );
  }

  return (
    <ScrollView
      horizontal
      style={styles.strip}
      contentContainerStyle={styles.stripContent}
      showsHorizontalScrollIndicator={false}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={text}
        accessibilityHint="Vuelve a acortar el texto"
        onPress={toggle}
        onLongPress={onLongPress}
      >
        <Text variant="bodyStrong" numberOfLines={1} style={textStyle}>
          {text}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  collapsed: {
    flex: 1,
    paddingVertical: spacing.xxs,
  },
  strip: {
    flex: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  stripContent: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
});
