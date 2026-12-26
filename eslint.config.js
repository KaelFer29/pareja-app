const { readdirSync } = require('node:fs');
const { join } = require('node:path');

const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

const features = readdirSync(join(__dirname, 'src/features'));

const supabaseClient = {
  regex: '^(@/shared/lib|\\.|.*/lib)/supabase$',
  message: 'Solo api.ts y shared/lib llaman a Supabase.',
};

const featuresAndRoutes = {
  regex: '^@/(features|app)/',
  message: 'shared/ no depende de features ni de rutas.',
};

const SPACE = 'Property[key.name=/^(border\\w*Radius|\\w*[gG]ap|margin\\w*|padding\\w*)$/]';
const LETTER = 'Property[key.name=/^(fontSize|fontFamily|fontWeight|lineHeight|letterSpacing)$/]';
const COLOR = 'Property[key.name=/^(color|\\w+Color)$/]';

const handWrittenStyles = [
  {
    selector: `Literal[value=/^(#[0-9a-fA-F]{3,8}|rgba?\\()/], ${COLOR} > Literal[value!='transparent']`,
    message: 'Los colores salen de @/shared/theme.',
  },
  {
    selector: `${LETTER} > Literal`,
    message: 'La letra sale de typography en @/shared/theme.',
  },
  {
    selector: [
      'Literal[value>0]',
      'UnaryExpression > Literal',
      'ConditionalExpression > Literal[value>0]',
    ]
      .map((value) => `${SPACE} > ${value}`)
      .join(', '),
    message: 'Los espacios y radios salen de spacing y radius en @/shared/theme.',
  },
];

function otherFeatures(name) {
  return {
    regex: `^@/(features/(?!${name}/)|app/)`,
    message: 'Una feature no importa de otra ni de las rutas. Lo que comparten va a shared/.',
  };
}

function leavingFolder(levels) {
  return {
    regex: `^(\\.\\./){${levels}}`,
    message: 'Entre carpetas distintas se importa con @/.',
  };
}

function featureRules(name) {
  const folder = `src/features/${name}`;
  return [
    forbidImports(
      [`${folder}/*.{ts,tsx}`],
      [otherFeatures(name), supabaseClient, leavingFolder(1)],
    ),
    forbidImports(
      [`${folder}/*/**/*.{ts,tsx}`],
      [otherFeatures(name), supabaseClient, leavingFolder(2)],
    ),
    forbidImports([`${folder}/{api,*-api}.ts`], [otherFeatures(name), leavingFolder(1)]),
  ];
}

function forbidImports(files, patterns) {
  return { files, rules: { 'no-restricted-imports': ['error', { patterns }] } };
}

function limitSize(files, maximumLines) {
  return { files, rules: { 'max-lines': ['error', { max: maximumLines }] } };
}

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,
  {
    files: ['src/**/*.{ts,tsx}', 'supabase/functions/**/*.ts'],
    rules: {
      'max-lines': ['error', { max: 250 }],
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true }],
      complexity: ['error', 15],
      'max-depth': ['error', 4],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-warning-comments': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  limitSize(['src/app/**/*.tsx'], 120),
  limitSize(['src/shared/utils/**/*.ts'], 200),
  limitSize(['**/*.test.{js,ts,tsx}'], 400),
  {
    files: ['src/{features,shared}/**/*.{ts,tsx}'],
    rules: { 'import/no-default-export': 'error' },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', ...handWrittenStyles],
    },
  },
  forbidImports(['src/app/**/*.tsx'], [supabaseClient]),
  forbidImports(
    ['src/shared/**/*.{ts,tsx}'],
    [featuresAndRoutes, supabaseClient, leavingFolder(1)],
  ),
  forbidImports(['src/shared/lib/**/*.ts'], [featuresAndRoutes, leavingFolder(1)]),
  ...features.flatMap(featureRules),
  {
    files: ['src/shared/theme/**/*.ts', '**/*.test.{js,ts,tsx}'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    files: ['**/*.test.{js,ts,tsx}'],
    rules: { 'max-lines-per-function': 'off' },
  },
  {
    files: ['tests/quality/**/*.js'],
    languageOptions: {
      globals: { __dirname: 'readonly', expect: 'readonly', test: 'readonly' },
    },
  },
  {
    files: ['tests/demo/**/*.js'],
    languageOptions: {
      globals: {
        __dirname: 'readonly',
        Buffer: 'readonly',
        expect: 'readonly',
        process: 'readonly',
        test: 'readonly',
      },
    },
  },
  {
    files: ['src/features/*/native.ts'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    files: ['supabase/functions/**/*.ts'],
    rules: { 'import/no-unresolved': ['error', { ignore: ['^npm:', '^jsr:'] }] },
  },
  {
    ignores: ['dist/*', 'src/shared/lib/database.types.ts'],
  },
]);
