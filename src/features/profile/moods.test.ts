import { hasMood, lastEmoji, moodLabel } from './moods';

test.each([
  ['hola', ''],
  ['😊', '😊'],
  ['😊 y 🎄', '🎄'],
  ['👍🏽', '👍🏽'],
  ['👩‍❤️‍👨', '👩‍❤️‍👨'],
  ['🇨🇱', '🇨🇱'],
  ['2️⃣', '2️⃣'],
  ['👨‍👩‍👧‍👦‍👶‍👶', ''],
])('the last emoji of "%s" is "%s"', (text, emoji) => {
  expect(lastEmoji(text)).toBe(emoji);
});

test('a mood is an emoji, some words or both', () => {
  expect(moodLabel('😊', ' feliz ')).toBe('😊 feliz');
  expect(moodLabel('😊', null)).toBe('😊');
  expect(moodLabel(null, 'feliz')).toBe('feliz');
  expect(moodLabel(null, '  ')).toBeNull();
  expect([hasMood('😊'), hasMood(null, 'x'), hasMood(null, ' ')]).toEqual([true, true, false]);
});
