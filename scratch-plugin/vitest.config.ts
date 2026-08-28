import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ['scratch-plugin/src/**/*.test.ts'],
  },
})
