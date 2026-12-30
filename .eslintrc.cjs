module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
  settings: {
    react: { version: 'detect' },
    'import/resolver': { alias: { map: [['src', './src']], extensions: ['.js', '.jsx', '.json'] } },
  },
  extends: ['eslint:recommended', 'plugin:react/recommended', 'plugin:react/jsx-runtime', 'plugin:react-hooks/recommended', 'plugin:jsx-a11y/recommended', 'prettier'],
  plugins: ['import', 'unused-imports'],
  rules: {
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'no-unused-vars': 'off',
    'react/prop-types': 'off',
    'react/display-name': 'off',
    'jsx-a11y/no-autofocus': 'off',
    'import/named': 'error',
    'import/no-unresolved': 'error',
    'unused-imports/no-unused-imports': 'warn',
    'unused-imports/no-unused-vars': ['warn', { args: 'none', ignoreRestSiblings: true }],
  },
};
