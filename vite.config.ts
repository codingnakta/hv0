import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// base './': Electron에서 file://로 열어도 에셋 경로가 깨지지 않게 한다.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
