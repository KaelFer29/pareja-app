const ts = require('typescript');

const { read, sourceFiles } = require('./source-files');

const COPY_LIMIT = 110;
const QUERY_COPY_LIMIT = 210;
const QUERY_FILES = /\/(api|hooks)\.ts$/;

function shapeOf(node) {
  if (ts.isIdentifier(node)) return 'name';
  if (ts.isStringLiteralLike(node) || ts.isJsxText(node)) return 'text';
  if (ts.isNumericLiteral(node)) return 'number';
  return node.getText();
}

function shapesOf(file) {
  const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true);
  const shapes = [];

  function visit(node) {
    if (ts.isImportDeclaration(node) || node.kind === ts.SyntaxKind.EndOfFileToken) return;
    const children = node.getChildren();
    if (children.length > 0) return children.forEach(visit);
    if (!node.getText().trim()) return;
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    shapes.push({ shape: shapeOf(node), line: line + 1 });
  }

  visit(source);
  return shapes;
}

function copiesBetween(files, limit) {
  const seen = new Map();
  const copies = new Map();
  for (const file of files) {
    const shapes = shapesOf(file);
    for (let start = 0; start + limit <= shapes.length; start++) {
      const block = shapes.slice(start, start + limit);
      const key = block.map(({ shape }) => shape).join(' ');
      const place = { file, from: block[0].line, to: block.at(-1).line };
      const first = seen.get(key);
      if (!first) seen.set(key, place);
      else if (first.file !== file) copies.set(`${first.file} ${file}`, [first, place]);
    }
  }
  return [...copies.values()].map((places) =>
    places.map(({ file, from, to }) => `${file}:${from}-${to}`).join(' = '),
  );
}

const files = sourceFiles('src').filter((file) => !file.includes('.test.'));

test('no component or function is a copy of another with different names', () => {
  const written = files.filter((file) => !QUERY_FILES.test(file));
  expect(copiesBetween(written, COPY_LIMIT)).toEqual([]);
});

test('queries only repeat the name of the table and its columns', () => {
  expect(copiesBetween(files, QUERY_COPY_LIMIT)).toEqual([]);
});
