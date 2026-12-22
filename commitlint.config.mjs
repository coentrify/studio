// The form of a commit message (Commits).
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', ['feat', 'fix', 'chore', 'docs', 'refactor', 'revert']],
    'body-max-line-length': [0],
  },
};
