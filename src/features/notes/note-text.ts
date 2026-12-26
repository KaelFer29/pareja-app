import type { Note } from './types';

export function noteText({ title, content }: Pick<Note, 'title' | 'content'>) {
  if (title) return { title, body: content.trim() };
  const [firstLine, ...otherLines] = content.split('\n');
  return { title: firstLine, body: otherLines.join('\n').trim() };
}
