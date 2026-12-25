const ts = require('typescript');

const { read, sourceFiles } = require('./source-files');

const COPY_LIMIT = 130;
const QUERY_FILES = /\/(api|[\w-]+-api|hooks|realtime)\.ts$/;

function shapeOf(node) {
  if (ts.isIdentifier(node)) return 'name';
  if (ts.isStringLiteralLike(node) || ts.isJsxText(node)) return 'text';
  if (ts.isNumericLiteral(node)) return 'number';
  return node.getText();
}

function shapesOf(root, source) {
  const shapes = [];

  function visit(node) {
    if (ts.isImportDeclaration(node) || node.kind === ts.SyntaxKind.EndOfFileToken) return;
    const children = node.getChildren(source);
    if (children.length > 0) return children.forEach(visit);
    if (!node.getText(source).trim()) return;
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
    shapes.push({ shape: shapeOf(node), line: line + 1 });
  }

  visit(root);
  return shapes;
}

function piecesOf(file) {
  const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true);
  const roots = QUERY_FILES.test(file) ? source.statements : [source];
  return roots.map((root) => shapesOf(root, source));
}

function copiesBetween(files) {
  const seen = new Map();
  const copies = new Map();
  for (const file of files) {
    for (const shapes of piecesOf(file)) {
      for (let start = 0; start + COPY_LIMIT <= shapes.length; start++) {
        const block = shapes.slice(start, start + COPY_LIMIT);
        const key = block.map(({ shape }) => shape).join(' ');
        const place = { file, from: block[0].line, to: block.at(-1).line };
        const first = seen.get(key);
        if (!first) seen.set(key, place);
        else if (first.file !== file) copies.set(`${first.file} ${file}`, [first, place]);
      }
    }
  }
  return [...copies.values()].map((places) =>
    places.map(({ file, from, to }) => `${file}:${from}-${to}`).join(' = '),
  );
}

test('no file copies a block of another, even with different names', () => {
  const written = sourceFiles('src').filter(
    (file) => !file.startsWith('src/app/') && !file.includes('.test.'),
  );
  expect(copiesBetween(written)).toEqual([]);
});
