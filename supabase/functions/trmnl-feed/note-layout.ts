const COLUMN_WIDTH = 570;
const AREA_HEIGHT = 613;
const REPLY_HEIGHT = 124;
const MORE_HEIGHT = 66;
const GAP = 20;

const TEXT_SIZES = [32, 29, 27, 24, 22, 20];
const TEXT_CHAR_WIDTH = 0.57;
const TEXT_LINE_HEIGHT = 1.42;

const TITLE_STEPS = [
  { maxWidth: 12, size: 96 },
  { maxWidth: 18, size: 60 },
  { maxWidth: 29, size: 44 },
];
const SMALLEST_TITLE = 38;
const TITLE_CHAR_WIDTH = 0.44;
const TITLE_LINE_HEIGHT = 1.15;
const TITLE_MAX_LINES = 2;

const UPPERCASE_LETTER = 1.35;
const WIDEST_LETTER = 1.65;

const CENTERED_MAX_LENGTH = 250;
const CENTERED_MAX_LINES = 9;

export type NoteText = {
  title: string;
  content: string;
  hasReply: boolean;
};

export type NoteLayout = {
  title_size: number;
  text_size: number;
  centered: boolean;
  content: string;
  more_in_app: boolean;
};

const segmenter = new Intl.Segmenter('es', { granularity: 'grapheme' });

function segmentWidth(segment: string) {
  if (/^[MW]$/.test(segment)) return WIDEST_LETTER;
  return /^\p{Lu}$/u.test(segment) ? UPPERCASE_LETTER : segment.length;
}

function textWidth(text: string) {
  return Array.from(segmenter.segment(text)).reduce(
    (total, { segment }) => total + segmentWidth(segment),
    0,
  );
}

function charsPerLine(size: number, charWidth: number) {
  return Math.floor(COLUMN_WIDTH / (size * charWidth));
}

function titleSize(title: string) {
  return TITLE_STEPS.find((step) => textWidth(title) <= step.maxWidth)?.size ?? SMALLEST_TITLE;
}

function titleHeight(title: string, size: number) {
  if (!title) return 0;
  const lines = Math.ceil(textWidth(title) / charsPerLine(size, TITLE_CHAR_WIDTH));
  return Math.min(lines, TITLE_MAX_LINES) * size * TITLE_LINE_HEIGHT + GAP;
}

function lineEnds(content: string, limit: number) {
  const ends: number[] = [];
  let paragraphStart = 0;

  for (const paragraph of content.split('\n')) {
    let width = 0;
    let widthSinceSpace = 0;
    let lastSpace = -1;
    let position = 0;
    for (const { segment } of segmenter.segment(paragraph)) {
      const isSpace = segment.trim() === '';
      const segmentSize = segmentWidth(segment);
      if (!isSpace && width > 0 && width + segmentSize > limit) {
        const breaksAtSpace = lastSpace >= 0;
        ends.push(paragraphStart + (breaksAtSpace ? lastSpace : position));
        width = breaksAtSpace ? widthSinceSpace : 0;
        lastSpace = -1;
      }
      width += segmentSize;
      widthSinceSpace += segmentSize;
      if (isSpace) {
        lastSpace = position;
        widthSinceSpace = 0;
      }
      position += segment.length;
    }
    ends.push(paragraphStart + paragraph.length);
    paragraphStart += paragraph.length + 1;
  }
  return ends;
}

function cutAfterLine(content: string, ends: number[], lines: number) {
  return `${content.slice(0, ends[lines - 1]).replace(/[\s,;:.]+$/, '')}…`;
}

export function layoutNote({ title, content, hasReply }: NoteText): NoteLayout {
  const title_size = titleSize(title);
  const textArea = AREA_HEIGHT - titleHeight(title, title_size);
  const available = textArea - (hasReply ? REPLY_HEIGHT : 0);

  for (const text_size of TEXT_SIZES) {
    const lines = lineEnds(content, charsPerLine(text_size, TEXT_CHAR_WIDTH)).length;
    if (lines * text_size * TEXT_LINE_HEIGHT > available) continue;
    const centered = content.length <= CENTERED_MAX_LENGTH && lines <= CENTERED_MAX_LINES;
    return { title_size, text_size, centered, content, more_in_app: false };
  }

  const text_size = TEXT_SIZES[TEXT_SIZES.length - 1];
  const ends = lineEnds(content, charsPerLine(text_size, TEXT_CHAR_WIDTH));
  const fitting = Math.floor((textArea - MORE_HEIGHT) / (text_size * TEXT_LINE_HEIGHT));
  return {
    title_size,
    text_size,
    centered: false,
    content: ends.length > fitting ? cutAfterLine(content, ends, fitting) : content,
    more_in_app: true,
  };
}
