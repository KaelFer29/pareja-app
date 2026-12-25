const { readdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');

const ROOT = join(__dirname, '../..');

function read(file) {
  return readFileSync(join(ROOT, file), 'utf8');
}

function sourceFiles(folder) {
  return readdirSync(join(ROOT, folder), { recursive: true })
    .filter((file) => /\.(js|ts|tsx)$/.test(file) && !file.endsWith('database.types.ts'))
    .map((file) => join(folder, file));
}

function exportedNames(file, kinds = 'function|const|type') {
  const declaration = new RegExp(`^export (?:async )?(?:${kinds}) (\\w+)`, 'gm');
  return [...read(file).matchAll(declaration)].map(([, name]) => name);
}

module.exports = { exportedNames, read, sourceFiles };
