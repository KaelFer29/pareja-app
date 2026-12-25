const { exportedNames, read, sourceFiles } = require('./source-files');

const SHARED_FOLDERS = ['ui', 'hooks', 'lib', 'utils'];
const PLUMBING = ['src/shared/lib/query-client.ts', 'src/shared/lib/supabase.ts'];

function sharedModules() {
  return SHARED_FOLDERS.flatMap((folder) => sourceFiles(`src/shared/${folder}`)).filter(
    (file) => !file.includes('.test.') && !PLUMBING.includes(file),
  );
}

function indexedNames() {
  const [, table] = read('CLAUDE.md').split('| Necesito | Ya existe |');
  const [rows] = table.split('\n\n');
  return new Set([...rows.matchAll(/`([A-Za-z_]+)`/g)].map(([, name]) => name));
}

test('the index of CLAUDE.md names every shared module', () => {
  const indexed = indexedNames();
  const missing = sharedModules().filter(
    (module) => !exportedNames(module).some((name) => indexed.has(name)),
  );
  expect(missing).toEqual([]);
});

test('the index does not name pieces that no longer exist', () => {
  const existing = new Set(sharedModules().flatMap(exportedNames));
  const indexed = [...indexedNames()];
  expect(indexed.length).toBeGreaterThan(20);
  expect(indexed.filter((name) => !existing.has(name))).toEqual([]);
});
