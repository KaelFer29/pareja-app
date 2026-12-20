import type { Swatch } from '@/shared/theme';

function channels(hex: string) {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function mixHex(first: string, second: string) {
  const a = channels(first);
  const b = channels(second);
  const mixed = a.map((channel, index) => Math.round((channel + b[index]) / 2));
  return `#${mixed.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

export function mixSwatches(first: Swatch, second: Swatch): Swatch {
  return { strong: mixHex(first.strong, second.strong), soft: mixHex(first.soft, second.soft) };
}
