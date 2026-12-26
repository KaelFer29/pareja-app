import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';

import { colors } from '@/shared/theme';
import { SCREEN_PADDING } from '@/shared/ui/screen';

const DOT_GAP = 20;
const DOT_RADIUS = 1.2;

export function DottedPage({ children }: PropsWithChildren) {
  return (
    <View style={styles.page}>
      <Svg width="100%" height="100%" pointerEvents="none" style={styles.dots}>
        <Defs>
          <Pattern id="dots" width={DOT_GAP} height={DOT_GAP} patternUnits="userSpaceOnUse">
            <Circle cx={DOT_GAP / 2} cy={DOT_GAP / 2} r={DOT_RADIUS} fill={colors.pageDot} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#dots)" />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    marginHorizontal: -SCREEN_PADDING,
  },
  dots: {
    position: 'absolute',
  },
});
