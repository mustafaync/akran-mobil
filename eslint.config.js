// ESLint ayarları (Expo'nun önerdiği kurallar)
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'node_modules/*'],
  },
  {
    // Test dosyalarında describe, test, expect gibi Jest fonksiyonları tanımlı kabul edilir
    files: ['__tests__/**/*.js'],
    languageOptions: {
      globals: { describe: 'readonly', test: 'readonly', expect: 'readonly', jest: 'readonly', beforeEach: 'readonly' },
    },
  },
]);
