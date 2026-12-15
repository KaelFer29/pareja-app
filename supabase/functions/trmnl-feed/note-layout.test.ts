import { assert, assertEquals } from 'jsr:@std/assert@1';

import { layoutNote } from './note-layout.ts';

const SHORT = 'Mañana pasamos por el mercado y después vemos una película en la casa';
const SENTENCE = 'Tenemos que comprar pan y leche para el lunes. ';

Deno.test('a short note is centered with the largest text', () => {
  const layout = layoutNote({ title: 'Paseos', content: SHORT, hasReply: true });
  assertEquals(layout, {
    title_size: 96,
    text_size: 32,
    centered: true,
    content: SHORT,
    more_in_app: false,
  });
});

Deno.test('a note over 250 characters aligns left and shrinks without being cut', () => {
  const content = SENTENCE.repeat(10).trim();
  const layout = layoutNote({
    title: 'Plan para el viaje al museo',
    content,
    hasReply: false,
  });
  assertEquals(layout.centered, false);
  assertEquals(layout.more_in_app, false);
  assertEquals(layout.content, content);
  assertEquals(layout.title_size, 44);
  assert(layout.text_size < 32 && layout.text_size >= 24);
});

Deno.test('a reply leaves less room for the note', () => {
  const content = SENTENCE.repeat(10).trim();
  const alone = layoutNote({ title: 'Hola', content, hasReply: false });
  const replied = layoutNote({ title: 'Hola', content, hasReply: true });
  assert(replied.text_size < alone.text_size);
});

Deno.test('a huge note is cut at a word with an ellipsis at the smallest size', () => {
  const content = SENTENCE.repeat(200).trim();
  const layout = layoutNote({ title: 'Plan', content, hasReply: true });
  assertEquals(layout.more_in_app, true);
  assertEquals(layout.text_size, 20);
  assertEquals(layout.centered, false);
  assert(layout.content.endsWith('…'));
  const kept = layout.content.slice(0, -1);
  assert(content.startsWith(kept));
  assert(/[\s.,]/.test(content[kept.length]));
  assert(kept.length > 400 && kept.length < 1200);
});

Deno.test('many short lines are cut by height and keep their line breaks', () => {
  const content = Array.from({ length: 60 }, (_, index) => `Punto ${index + 1}`).join('\n');
  const layout = layoutNote({ title: 'Lista', content, hasReply: false });
  assertEquals(layout.more_in_app, true);
  assert(layout.content.startsWith('Punto 1\nPunto 2\n'));
  assert(layout.content.split('\n').length < 30);
});

Deno.test('a short note with many lines is not centered off the screen', () => {
  const content = Array.from({ length: 30 }, () => 'a').join('\n');
  const layout = layoutNote({ title: 'Lista', content, hasReply: true });
  assertEquals(layout.centered, false);
});

Deno.test('an endless word is cut without breaking an emoji', () => {
  const layout = layoutNote({ title: '', content: '🤍'.repeat(5000), hasReply: false });
  assertEquals(layout.more_in_app, true);
  assert(/^(🤍)+…$/u.test(layout.content.replaceAll('\n', '')));
});

Deno.test('long titles use smaller text', () => {
  const sizes = ['Paseos', 'Buenos días Mili', 'Plan para el viaje al museo', 'x '.repeat(60)].map(
    (title) => layoutNote({ title, content: 'Hola', hasReply: false }).title_size,
  );
  assertEquals(sizes, [96, 60, 44, 38]);
});

Deno.test('a note that only fits without its reply stays whole and points to the app', () => {
  const content = Array.from({ length: 18 }, () => 'a').join('\n');
  const layout = layoutNote({ title: 'Hola', content, hasReply: true });
  const short = layoutNote({ title: 'Hola', content: 'a', hasReply: true });
  assertEquals(short.more_in_app, false);
  assertEquals(layout.more_in_app, true);
  assertEquals(layout.text_size, 20);
});

Deno.test('a whole note without room for its reply keeps every word', () => {
  const content = Array.from({ length: 14 }, () => 'a').join('\n');
  const layout = layoutNote({ title: 'Hola', content, hasReply: true });
  assertEquals(layout.content, content);
  assertEquals(layout.more_in_app, true);
});

Deno.test('uppercase text takes more room and gets a smaller size', () => {
  const lower = layoutNote({ title: 'Hola', content: 'mamá www '.repeat(27), hasReply: true });
  const upper = layoutNote({ title: 'Hola', content: 'MAMÁ WWW '.repeat(27), hasReply: true });
  assert(upper.text_size < lower.text_size);
  assertEquals(layoutNote({ title: 'WWWWWWWWWWW', content: 'a', hasReply: true }).title_size, 44);
});

Deno.test('the cut does not leave a comma before the ellipsis', () => {
  const layout = layoutNote({ title: '', content: 'pasto, '.repeat(400), hasReply: false });
  assert(layout.content.endsWith('pasto…'));
});

Deno.test('a one line title does not steal room from a 500 character note', () => {
  const content = 'Tenemos que comprar frutas y pan para el lunes. '.repeat(10).trim();
  const title = 'Plan para el viaje al museo';
  assertEquals(layoutNote({ title, content, hasReply: false }).text_size, 27);
});
