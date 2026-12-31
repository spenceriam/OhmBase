import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'gauntlet/**/*.test.ts'],
    // Legacy hand-rolled test harness for the dormant pin-assignment library.
    exclude: ['node_modules/**', 'src/lib/pin-assignment.test.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), 'src'),
    },
  },
});
