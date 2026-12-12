import { afterEach, describe, expect, test, vi } from 'vitest'

import robots from '@/app/robots'
import { SITE_URL } from '@/lib/site.mjs'

afterEach(() => {
    vi.unstubAllEnvs()
})

describe('robots', () => {
    test('blocks every crawler unless the site is indexable', () => {
        vi.stubEnv('SITE_INDEXABLE', '')

        expect(robots()).toEqual({ rules: { disallow: '/', userAgent: '*' } })
    })

    test('reads SITE_INDEXABLE at request time and lists the sitemap', () => {
        vi.stubEnv('SITE_INDEXABLE', 'true')

        expect(robots()).toEqual({
            rules: {
                allow: '/',
                disallow: ['/admin', '/api'],
                userAgent: '*',
            },
            sitemap: `${SITE_URL}/sitemap.xml`,
        })
    })
})
