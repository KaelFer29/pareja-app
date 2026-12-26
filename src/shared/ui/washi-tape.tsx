import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, radius } from '@/shared/theme';
import type { Tape } from '@/shared/utils/person-tape';
import { tapePatternPath } from '@/shared/utils/tape-pattern';

type WashiTapeProps = {
  tape: Tape;
  width: number;
  height: number;
  tilt?: string;
  style?: StyleProp<ViewStyle>;
};

export function WashiTape({ tape, width, height, tilt = '0deg', style }: WashiTapeProps) {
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
        <Path d={tapePatternPath(tape.pattern, { width, height })} fill={colors.tapePattern} />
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
