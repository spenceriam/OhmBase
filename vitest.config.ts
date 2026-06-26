import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = (n: string) => resolve(here, `packages/${n}/src/index.ts`);

export default defineConfig({
  resolve: {
    alias: {
      '@ohmbase/netlist': pkg('netlist'),
      '@ohmbase/library': pkg('library'),
      '@ohmbase/erc': pkg('erc'),
      '@ohmbase/router': pkg('router'),
      '@ohmbase/codegen': pkg('codegen'),
      '@ohmbase/sim': pkg('sim'),
    },
  },
  test: {
    include: ['packages/**/*.test.ts'],
  },
});
