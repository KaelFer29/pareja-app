import { capitalize } from './capitalize';
import { failureMessage } from './failure-message';
import { withArticle } from './item-name';

test('builds the sentences about an item', () => {
  const note = { article: 'la', noun: 'nota' } as const;
  expect(withArticle(note)).toBe('la nota');
  expect(capitalize(withArticle(note))).toBe('La nota');
  expect(capitalize('')).toBe('');
});

test('a failure says what happened and what to do', () => {
  expect(failureMessage('No se pudo guardar la nota')).toBe(
    'No se pudo guardar la nota. Revisa tu conexión e inténtalo de nuevo.',
  );
});
