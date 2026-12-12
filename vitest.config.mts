import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Run only files in src/__tests__/
    include: ['src/__tests__/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      // Measure coverage only over the pure game/logic layer — not React components or Skia render code.
      include: [
        'src/game/**',
        'src/store/**',
        'src/constants/**',
      ],
      exclude: [
        'src/game/levels.ts', // pure data, nothing to cover
      ],
      reporter: ['text', 'html'],
      thresholds: {
        lines: 80,
        functions: 80,
      },
    },
  },
});
