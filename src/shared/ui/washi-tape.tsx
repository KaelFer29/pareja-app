import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, radius } from '@/shared/theme';
import type { Tape } from '@/shared/utils/person-tape';
import { tapePatternPath } from '@/shared/utils/tape-pattern';

const SIZES = {
  mark: { width: 18, height: 10 },
  small: { width: 58, height: 18 },
  medium: { width: 74, height: 21 },
  large: { width: 88, height: 24 },
} as const;

type WashiTapeProps = {
  tape: Tape;
  size: keyof typeof SIZES;
  tilt?: string;
  style?: StyleProp<ViewStyle>;
};

export function WashiTape({ tape, size, tilt = '0deg', style }: WashiTapeProps) {
  const { width, height } = SIZES[size];

  return (
    <View
      pointerEvents="none"
      style={[
        styles.tape,
        { width, height, backgroundColor: tape.color, transform: [{ rotate: tilt }] },
        style,
      ]}
    >
      <Svg width={width} height={height}>
        <Path d={tapePatternPath(tape.pattern, SIZES[size])} fill={colors.tapePattern} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  tape: {
    borderRadius: radius.hairline,
    opacity: 0.8,
    overflow: 'hidden',
  },
});
