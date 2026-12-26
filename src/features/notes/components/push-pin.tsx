import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors } from '@/shared/theme';

export function PushPin({ style }: { style: StyleProp<ViewStyle> }) {
  return (
    <Svg width={30} height={36} viewBox="0 0 30 36" pointerEvents="none" style={style}>
      <Path d="M15 20l3 14" stroke={colors.textMuted} strokeWidth={2.4} strokeLinecap="round" />
      <Ellipse cx={15} cy={20} rx={9} ry={4.5} fill={colors.primaryPressed} />
      <Path d="M9.5 9h11l1.5 10c-3 2.6-11 2.6-14 0z" fill={colors.primaryPressed} />
      <Circle cx={15} cy={9} r={8} fill={colors.primary} />
      <Circle cx={12.5} cy={6.5} r={2.4} fill={colors.primarySoft} />
    </Svg>
  );
}
