import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    tags: [{ name: 'quarantine', description: 'Flaky test, excluded from the PR gate' }],
  },
});
