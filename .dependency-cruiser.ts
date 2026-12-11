import type { IConfiguration } from 'dependency-cruiser'

const config: IConfiguration = {
    extends: '@jubstaa/config/dependency-cruiser',
    forbidden: [
        {
            from: {
                orphan: true,
                pathNot: [
                    '\\.d\\.ts$',
                    '(^|/)tsconfig\\.json$',
                    '\\.test\\.tsx?$',
                    '^src/app/.*/(page|layout|not-found|error|loading|route|template|default|opengraph-image|apple-icon|icon|manifest|robots|sitemap)\\.(tsx?|js)$',
                    '^src/app/(apple-icon|opengraph-image|manifest|robots|sitemap|layout|not-found)\\.tsx?$',
                    '^src/(instrumentation(-client)?|proxy|payload\\.config)\\.ts$',
                    '^src/app/\\(payload\\)/',
                    '^src/migrations/',
                ],
            },
            name: 'no-orphans',
            severity: 'error',
            to: {},
        },
        {
            from: { path: '^src', pathNot: '\\.test\\.tsx?$' },
            name: 'not-to-dev-dep',
            severity: 'error',
            to: {
                dependencyTypes: ['npm-dev'],
                dependencyTypesNot: ['type-only'],
                pathNot: ['node_modules/@types/'],
            },
        },
    ],
    options: {
        exclude: { path: ['node_modules', '\\.next'] },
    },
}

export default config
