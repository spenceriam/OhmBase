import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = (name: string) => resolve(here, `../packages/${name}/src/index.ts`);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@ohmbase/netlist': pkg('netlist'),
      '@ohmbase/library': pkg('library'),
      '@ohmbase/erc': pkg('erc'),
      '@ohmbase/router': pkg('router'),
      '@ohmbase/codegen': pkg('codegen'),
      '@ohmbase/sim': pkg('sim'),
      '@': resolve(here, 'src'),
    },
  },
  server: { port: 9100, strictPort: false },
});
