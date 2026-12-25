const { readdirSync } = require('node:fs');
const { join } = require('node:path');

const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

const features = readdirSync(join(__dirname, 'src/features'));

const supabaseClient = {
  regex: '^(@/shared/lib|\\.)/supabase$',
  message: 'Solo api.ts y shared/lib llaman a Supabase.',
};

const featuresAndRoutes = {
  regex: '^@/(features|app)/',
  message: 'shared/ no depende de features ni de rutas.',
};

function otherFeatures(name) {
  return {
    regex: `^@/features/(?!${name}/)`,
    message: 'Una feature no importa de otra. Lo que comparten va a shared/.',
  };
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
    rules: {
      'import/no-default-export': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/^(#[0-9a-fA-F]{3,8}|rgba?\\()/]',
          message: 'Los colores salen de @/shared/theme.',
        },
      ],
    },
  },
  forbidImports(['src/app/**/*.tsx'], [supabaseClient]),
  forbidImports(['src/shared/**/*.{ts,tsx}'], [featuresAndRoutes, supabaseClient]),
  forbidImports(['src/shared/lib/**/*.ts'], [featuresAndRoutes]),
  ...features.flatMap((name) => [
    forbidImports([`src/features/${name}/**/*.{ts,tsx}`], [otherFeatures(name), supabaseClient]),
    forbidImports([`src/features/${name}/{api,*-api}.ts`], [otherFeatures(name)]),
  ]),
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
