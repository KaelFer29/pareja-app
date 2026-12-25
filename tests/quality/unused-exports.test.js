const { exportedNames, read, sourceFiles } = require('./source-files');

function filesNaming() {
  const naming = new Map();
  for (const file of [...sourceFiles('src'), ...sourceFiles('tests'), 'index.ts']) {
    for (const word of new Set(read(file).match(/\w+/g))) {
      naming.set(word, [...(naming.get(word) ?? []), file]);
    }
  }
  return naming;
}

test('src only exports what another file uses', () => {
  const naming = filesNaming();
  const unused = sourceFiles('src')
    .filter((file) => !file.startsWith('src/app/'))
    .flatMap((file) =>
      exportedNames(file)
        .filter((name) => naming.get(name).length < 2)
        .map((name) => `${file}: ${name}`),
    );
  expect(unused).toEqual([]);
});
