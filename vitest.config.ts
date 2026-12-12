import { defineConfig } from 'vitest/config'

export default defineConfig({
    resolve: { tsconfigPaths: true },
    test: {
        coverage: {
            enabled: true,
            exclude: ['src/migrations/**', 'src/components/ui/**'],
            provider: 'v8',
            thresholds: { functions: 95, lines: 92, perFile: true },
        },
    },
})
