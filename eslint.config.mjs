import node from 'eslint-plugin-n';

const BROWSER_GLOBALS = { document: 'readonly', getComputedStyle: 'readonly', scrollY: 'readonly', scrollTo: 'readonly', window: 'readonly' };

export default [
  { ignores: ['node_modules/', 'example/projects/', '.wrangler/'] },
  node.configs['flat/recommended-module'],
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      // No Abbreviated Names
      'id-length': ['error', { min: 2, properties: 'never', exceptions: ['_', 'a', 'b', 'x', 'y'] }],
      // A Script Ends As Its Event Loop Drains
      'n/no-process-exit': 'error',
      'no-undef': 'error',
      'no-unused-vars': 'error',
    },
  },
  { files: ['tests/browser.mjs', 'tests/page.test.mjs', 'tests/projects.test.mjs', 'tests/mailbox.test.mjs'], languageOptions: { globals: BROWSER_GLOBALS } },
  // The Worker runs on Cloudflare, and never on Node.
  { files: ['src/worker.mjs'], rules: { 'n/no-unsupported-features/node-builtins': 'off' } },
];
