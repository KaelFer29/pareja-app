import { Image, type ImageSource } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';

import { collageRows } from '../collage';

type MosaicProps = {
  sources: (ImageSource | null)[];
  size: number;
  onPressImage?: (index: number) => void;
};

export function PhotoMosaic({ sources, size, onPressImage }: MosaicProps) {
  const tiles = sources.map((source, index) => ({ source, index }));

  return (
    <View style={[styles.mosaic, { width: size, height: size }]}>
      {collageRows(tiles).map((row) => (
        <View key={row[0].index} style={styles.row}>
          {row.map(({ source, index }) => (
            <MosaicTile
              key={index}
              source={source}
              label={`Ver foto ${index + 1} de ${sources.length} en pantalla completa`}
              onPress={onPressImage && (() => onPressImage(index))}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

type MosaicTileProps = {
  source: ImageSource | null;
  label: string;
  onPress?: () => void;
};

function MosaicTile({ source, label, onPress }: MosaicTileProps) {
  const image = (
    <Image
      source={source}
      style={styles.image}
      contentFit="cover"
      transition={150}
      recyclingKey={source?.cacheKey ?? source?.uri}
    />
  );
  if (!onPress) return <View style={styles.tile}>{image}</View>;

  return (
    <Pressable
      accessibilityRole="imagebutton"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      {image}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  mosaic: {
    gap: spacing.xs,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.xs,
  },
  tile: {
    flex: 1,
  },
  image: {
    flex: 1,
    borderRadius: radius.hairline,
    backgroundColor: colors.surfaceMuted,
  },
  pressed: {
    opacity: 0.9,
  },
});
