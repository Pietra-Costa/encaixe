import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const caminho = (pasta: string) => fileURLToPath(new URL(pasta, import.meta.url));

export default defineConfig({
  resolve: { alias: { '@dados': caminho('./dados'), '@': caminho('./src') } },
  test: { include: ['testes/**/*.test.{ts,tsx}'] },
});
