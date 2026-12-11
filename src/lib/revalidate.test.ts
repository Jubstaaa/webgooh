import { afterEach, describe, expect, test, vi } from 'vitest'

const outsideRequest = new Error('static generation store missing')

vi.mock('next/cache', () => ({
    revalidatePath: () => {
        throw outsideRequest
    },
    revalidateTag: () => {
        throw outsideRequest
    },

    unstable_cache: <T>(fn: T) => fn,
}))

const { mergeTargets, revalidateTargets } = await import('./revalidate')

const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

afterEach(() => {
    consoleError.mockClear()
})

describe('revalidateTargets', () => {
    test('logs a failed revalidation instead of failing the save', () => {
        expect(() => {
            revalidateTargets({ paths: ['/blog'], tags: ['posts'] })
        }).not.toThrow()

        expect(consoleError).toHaveBeenCalledWith(
            'Revalidating tag "posts" failed',
            outsideRequest
        )
        expect(consoleError).toHaveBeenCalledWith(
            'Revalidating path "/blog" failed',
            outsideRequest
        )
    })
})

describe('mergeTargets', () => {
    test('drops duplicates and keeps first-seen order', () => {
        expect(
            mergeTargets(
                { paths: ['/a'], tags: ['posts', 'post:a'] },
                { paths: ['/a', '/b'], tags: ['posts', 'post:b'] }
            )
        ).toEqual({ paths: ['/a', '/b'], tags: ['posts', 'post:a', 'post:b'] })
    })
})
