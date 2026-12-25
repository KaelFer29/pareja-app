import { moodLabel } from './mood-label';

test.each([
  ['😊', ' feliz ', '😊 feliz'],
  ['😊', null, '😊'],
  [null, 'feliz', 'feliz'],
  [null, '  ', null],
  ['', '', null],
])('a mood of %j and %j reads %j', (mood_emoji, mood_text, label) => {
  expect(moodLabel({ mood_emoji, mood_text })).toBe(label);
});

test('nobody has no mood', () => {
  expect(moodLabel(null)).toBeNull();
});
