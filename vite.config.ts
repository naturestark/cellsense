import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Static relative base enables zero-config deployment to GitHub Pages
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
  },
});
