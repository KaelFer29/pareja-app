import { lastEmoji } from './moods';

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
