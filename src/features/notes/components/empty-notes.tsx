import { Image, StyleSheet, View } from 'react-native';

import { petTodoArt } from '@/shared/lib/pet-art';
import { noteColors, spacing } from '@/shared/theme';
import { Text } from '@/shared/ui/text';
import { WashiTape } from '@/shared/ui/washi-tape';
import { withGlyphRoom } from '@/shared/utils/handwriting';
import type { Tape } from '@/shared/utils/person-tape';

import { sheetStyle } from '../sheet-style';

const SHEET_WIDTH = 290;
const PET_SIZE = 250;

export function EmptyNotes({ tape }: { tape: Tape }) {
  return (
    <View style={styles.container}>
      <View style={styles.sheet}>
        <WashiTape tape={tape} size="large" tilt="-4deg" style={styles.tape} />
        <Text variant="handHeading" align="center" style={styles.title}>
          {withGlyphRoom('Aún no hay notas')}
        </Text>
        <Text align="center">Pega la primera con el botón + para compartirla con tu pareja.</Text>
      </View>
      <Image
        source={petTodoArt('adult', true)}
        style={styles.pet}
        accessibilityIgnoresInvertColors
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.xl,
  },
  sheet: {
    ...sheetStyle,
    width: SHEET_WIDTH,
    gap: spacing.sm,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    backgroundColor: noteColors.yellow.paper,
    transform: [{ rotate: '-1.6deg' }],
  },
  tape: {
    position: 'absolute',
    top: -(spacing.sm + spacing.xs),
    alignSelf: 'center',
  },
  title: {
    color: noteColors.yellow.ink,
  },
  pet: {
    width: PET_SIZE,
    height: PET_SIZE,
  },
});
