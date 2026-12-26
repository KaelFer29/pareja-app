import { noteText } from './note-text';

test('a note keeps its title and its text', () => {
  expect(noteText({ title: 'Compras', content: 'Pan\nPalta\n' })).toEqual({
    title: 'Compras',
    body: 'Pan\nPalta',
  });
});

test('without a title, the first line takes its place', () => {
  expect(noteText({ title: '', content: 'Te quiero\nmucho' })).toEqual({
    title: 'Te quiero',
    body: 'mucho',
  });
  expect(noteText({ title: '', content: 'Te quiero' })).toEqual({ title: 'Te quiero', body: '' });
});
