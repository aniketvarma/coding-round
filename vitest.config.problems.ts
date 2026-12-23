import { defineConfig } from 'vitest/config';

// npm run test:problems: runs every reference solution in the problem bank with the local node and python3.
// Kept out of npm test because it starts about a thousand processes.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.check.ts'],
    maxConcurrency: 8,
    testTimeout: 60_000,
  },
});
