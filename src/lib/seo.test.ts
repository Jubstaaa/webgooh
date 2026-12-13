import { describe, expect, test } from 'vitest'

import { absoluteUrl, buildMetadata } from '@/lib/seo'
import { SITE_URL } from '@/lib/site.mjs'

const base = { description: 'd', path: '/blog/x', title: 't' }

describe('absoluteUrl', () => {
    test('prefixes a relative path with the site origin', () => {
        expect(absoluteUrl('/api/media/file/a.webp')).toBe(
            `${SITE_URL}/api/media/file/a.webp`
        )
    })

    test('keeps an absolute CDN URL as it is', () => {
        const cdn = 'https://webgooh.fra1.cdn.digitaloceanspaces.com/a.webp'

        expect(absoluteUrl(cdn)).toBe(cdn)
    })
})

describe('buildMetadata', () => {
    test('leaves the image keys out without an image so the file-based image applies', () => {
        const metadata = buildMetadata(base)

        expect(metadata.openGraph).not.toHaveProperty('images')
        expect(metadata.twitter).not.toHaveProperty('images')
    })

    test('prefers the SEO image over the cover', () => {
        const metadata = buildMetadata({
            ...base,
            image: { url: '/cover.webp' } as never,
            seo: { image: { url: '/seo.webp' } as never },
        })

        expect(metadata.openGraph?.images).toEqual([{ url: '/seo.webp' }])
        expect(metadata.twitter?.images).toEqual(['/seo.webp'])
    })
})
