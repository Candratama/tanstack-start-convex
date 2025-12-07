import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
  },
  resolve: {
    alias: {
      '~': path.resolve(__dirname, './'),
      '@cvx': path.resolve(__dirname, './convex'),
    },
  },
});
