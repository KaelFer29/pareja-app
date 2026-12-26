type Size = { width: number; height: number };

type RatioLimits = { narrowest: number; widest: number };

const WIDE_RATIO = 1.2;

function ratioOf({ width, height }: Size) {
  return width > 0 && height > 0 ? width / height : 1;
}

export function isWide(photo: Size) {
  return ratioOf(photo) >= WIDE_RATIO;
}

export function croppedHeight(photo: Size, width: number, { narrowest, widest }: RatioLimits) {
  return width / Math.min(widest, Math.max(narrowest, ratioOf(photo)));
}

export function fitPhoto(photo: Size, available: Size): Size {
  const ratio = ratioOf(photo);
  const height = available.width / ratio;
  if (height <= available.height) return { width: available.width, height };
  return { width: available.height * ratio, height: available.height };
}
