export type TapePattern = 'stripes' | 'dots' | 'plain';

type Size = { width: number; height: number };

const STRIPE = 7;
const SLANT = 0.5;
const DOT_GAP = 10;
const DOT_RADIUS = 1.7;

function steps(from: number, to: number, by: number) {
  return Array.from({ length: Math.max(0, Math.ceil((to - from) / by)) }, (_, i) => from + i * by);
}

function stripe(x: number, height: number) {
  return `M${x} ${height}l${height * SLANT} ${-height}h${STRIPE}l${-height * SLANT} ${height}z`;
}

function dot(x: number, y: number) {
  const across = DOT_RADIUS * 2;
  const arc = `a${DOT_RADIUS} ${DOT_RADIUS} 0 1 0`;
  return `M${x - DOT_RADIUS} ${y}${arc} ${across} 0${arc} ${-across} 0z`;
}

export function tapePatternPath(pattern: TapePattern, { width, height }: Size) {
  if (pattern === 'plain') return '';
  if (pattern === 'stripes') {
    return steps(-height * SLANT, width, STRIPE * 2)
      .map((x) => stripe(x, height))
      .join('');
  }
  return steps(DOT_GAP / 2, height, DOT_GAP)
    .flatMap((y) => steps(DOT_GAP / 2, width, DOT_GAP).map((x) => dot(x, y)))
    .join('');
}
