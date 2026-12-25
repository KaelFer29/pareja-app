process.env.TZ = 'America/Santiago';

const UNTRANSPILED_PACKAGES = [
  'react-native',
  '@react-native',
  '@react-native-community',
  'expo',
  '@expo',
  '@expo-google-fonts',
  'react-navigation',
  '@react-navigation',
  'standard-navigation',
  '@maplibre',
];

module.exports = {
  preset: 'jest-expo/android',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/*.test.{js,ts,tsx}'],
  testTimeout: 30_000,
  transform: {
    '\\.[jt]sx?$': [
      'babel-jest',
      {
        presets: ['babel-preset-expo'],
        caller: { name: 'metro', bundler: 'jest', platform: 'android' },
      },
    ],
  },
  transformIgnorePatterns: [
    `/node_modules/(?!(${UNTRANSPILED_PACKAGES.join('|')}))`,
    '/node_modules/react-native-reanimated/plugin/',
    '/node_modules/@react-native/babel-preset/',
  ],
  moduleNameMapper: {
    '^lucide-react-native$':
      '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
  setupFiles: [
    '<rootDir>/tests/support/environment.ts',
    '<rootDir>/node_modules/react-native-gesture-handler/jestSetup.js',
  ],
  setupFilesAfterEnv: ['<rootDir>/tests/support/setup.ts'],
};
