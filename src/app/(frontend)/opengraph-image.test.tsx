import { describe, expect, test } from 'vitest'

import OpengraphImage, { contentType } from '@/app/(frontend)/opengraph-image'

describe('opengraph image', () => {
    test('renders a PNG', async () => {
        const response = OpengraphImage()
        const bytes = new Uint8Array(await response.arrayBuffer())

        expect(response.headers.get('content-type')).toBe(contentType)
        expect([...bytes.slice(1, 4)]).toEqual([0x50, 0x4e, 0x47])
    })
})
