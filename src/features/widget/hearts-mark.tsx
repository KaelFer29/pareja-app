import { SvgWidget } from 'react-native-android-widget';

import { colors } from '@/shared/theme';

const HEART =
  'M50 90 C47 88 6 63 6 33 C6 18 17 7 31 7 C39 7 46 11 50 18 C54 11 61 7 69 7 C83 7 94 18 94 33 C94 63 53 88 50 90 Z';

function heart(cx: number, cy: number, rotate: number, attributes: string) {
  return `<path d="${HEART}" transform="translate(${cx} ${cy}) rotate(${rotate}) scale(0.9) translate(-50 -48)" ${attributes}/>`;
}

function heartsSvg(cutColor: string) {
  const back = heart(58, 56, -14, `fill="${colors.accent}"`);
  const front = heart(
    102,
    64,
    14,
    `fill="${colors.primary}" stroke="${cutColor}" stroke-width="10" stroke-linejoin="round"`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120">${back}${front}</svg>`;
}

type HeartsMarkProps = {
  cutColor: string;
  width: number;
  height?: number;
};

export function HeartsMark({ cutColor, width, height = width * 0.75 }: HeartsMarkProps) {
  return <SvgWidget svg={heartsSvg(cutColor)} style={{ width, height }} />;
}
