import { Image, StyleSheet, View } from 'react-native';

import { petArt } from '@/shared/lib/pet-art';
import { colors, radius, spacing } from '@/shared/theme';
import { Text } from '@/shared/ui/text';
import { WashiTape } from '@/shared/ui/washi-tape';
import { withGlyphRoom } from '@/shared/utils/handwriting';
import type { Tape } from '@/shared/utils/person-tape';

import { PaperPile } from './paper-pile';
import { Polaroid } from './polaroid';

const FRAME = spacing.sm + spacing.xs;
const PICTURE_SIZE = 226;
const PET_SIZE = 212;

export function EmptyAlbum({ tape }: { tape: Tape }) {
  return (
    <View style={styles.container}>
      <PaperPile>
        <Polaroid frame={FRAME} tilt="-1deg">
          <View style={styles.picture}>
            <Image
              source={petArt('adult', 'happy')}
              style={styles.pet}
              accessibilityIgnoresInvertColors
            />
          </View>
          <Text variant="handHeading" align="center" style={styles.title}>
            {withGlyphRoom('Aún no hay fotos')}
          </Text>
          <WashiTape tape={tape} width={82} height={23} tilt="-4deg" style={styles.tape} />
        </Polaroid>
      </PaperPile>
      <Text tone="accent" align="center" style={styles.hint}>
        Sube la primera con el botón + y tu pareja la verá al instante.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.xl,
    paddingTop: spacing.xl,
  },
  picture: {
    width: PICTURE_SIZE,
    height: PICTURE_SIZE,
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderRadius: radius.hairline,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
  },
  pet: {
    width: PET_SIZE,
    height: PET_SIZE,
  },
  title: {
    paddingTop: spacing.sm,
  },
  tape: {
    position: 'absolute',
    top: -spacing.sm,
    alignSelf: 'center',
  },
  hint: {
    maxWidth: 280,
  },
});
