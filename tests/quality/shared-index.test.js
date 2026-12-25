const { readdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');

const ROOT = join(__dirname, '../..');
const SHARED_FOLDERS = ['ui', 'hooks', 'lib', 'utils'];
const PLUMBING = ['database.types.ts', 'query-client.ts', 'supabase.ts'];

function sharedModules() {
  return SHARED_FOLDERS.flatMap((folder) =>
    readdirSync(join(ROOT, 'src/shared', folder))
      .filter((file) => !file.includes('.test.') && !PLUMBING.includes(file))
      .map((file) => join('src/shared', folder, file)),
  );
}

function exportedNames(module) {
  const code = readFileSync(join(ROOT, module), 'utf8');
  const declarations = code.matchAll(/^export (?:async )?(?:function|const) (\w+)/gm);
  return [...declarations].map(([, name]) => name);
}

function indexedNames() {
  const rules = readFileSync(join(ROOT, 'CLAUDE.md'), 'utf8');
  const [, table] = rules.split('| Necesito | Ya existe |');
  const [rows] = table.split('\n\n');
  return new Set([...rows.matchAll(/`([A-Za-z]+)`/g)].map(([, name]) => name));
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
