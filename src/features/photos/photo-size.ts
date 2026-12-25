type Size = { width: number; height: number };

export function fitPhoto(photo: Size, available: Size): Size {
  const ratio = photo.width > 0 && photo.height > 0 ? photo.width / photo.height : 1;
  const height = available.width / ratio;
  if (height <= available.height) return { width: available.width, height };
  return { width: available.height * ratio, height: available.height };
}
