from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
SOURCES = {
    '': ROOT / 'assets/pet',
    'christmas-': ROOT / 'assets/pet/christmas',
    'new-year-': ROOT / 'assets/pet/new-year',
}
OUTPUT = ROOT / 'supabase/functions/trmnl-feed/art'
STAGES = ['baby', 'puppy', 'adult']
MOODS = ['happy', 'calm', 'hungry', 'lonely', 'sleepy']
SIZE = 820
CONTRAST = 1.35
GRAY_LEVELS = 16


def gray_palette():
    palette = Image.new('P', (1, 1))
    step = 255 // (GRAY_LEVELS - 1)
    levels = [value for level in range(GRAY_LEVELS) for value in (level * step,) * 3]
    palette.putpalette(levels + [0] * (768 - len(levels)))
    return palette


def convert(source: Path, target: Path, palette: Image.Image):
    art = Image.open(source).convert('RGBA')
    canvas = Image.new('RGBA', art.size, (255, 255, 255, 255))
    canvas.alpha_composite(art)
    gray = ImageEnhance.Contrast(canvas.convert('L')).enhance(CONTRAST)
    resized = gray.resize((SIZE, SIZE), Image.LANCZOS).convert('RGB')
    dithered = resized.quantize(palette=palette, dither=Image.Dither.FLOYDSTEINBERG)
    dithered.convert('L').save(target, optimize=True)


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    palette = gray_palette()
    for prefix, folder in SOURCES.items():
        for stage in STAGES:
            for mood in MOODS:
                convert(folder / f'{stage}-{mood}.webp', OUTPUT / f'{prefix}{stage}-{mood}.png', palette)


if __name__ == '__main__':
    main()
