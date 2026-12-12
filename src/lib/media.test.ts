import type { Media } from '@payload-types'

import { describe, expect, test } from 'vitest'

import { mediaAlt, mediaUrl } from '@/lib/media'

const image = { alt: 'Kapak', url: '/kapak.webp' } as Media

describe('media helpers', () => {
    test('read the url and alt of a populated media document', () => {
        expect(mediaUrl(image)).toBe('/kapak.webp')
        expect(mediaAlt(image)).toBe('Kapak')
    })

    test('fall back when the media is an unpopulated id or missing', () => {
        expect(mediaUrl(7)).toBeNull()
        expect(mediaUrl(null)).toBeNull()
        expect(mediaAlt(undefined, 'Webgooh')).toBe('Webgooh')
    })
})
