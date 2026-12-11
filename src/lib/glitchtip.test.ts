import { beforeEach, expect, test, vi } from 'vitest'

const captureException = vi.fn()

vi.mock('@sentry/nextjs', () => ({ captureException }))

const { reportPayloadError } = await import('./glitchtip')

type HookArgs = Parameters<typeof reportPayloadError>[0]

function payloadError(status?: number): HookArgs {
    return {
        error: Object.assign(new Error('boom'), { status }),
    } as unknown as HookArgs
}

beforeEach(() => {
    captureException.mockClear()
})

test.each([undefined, 500, 503])(
    'reports a Payload error with status %p',
    async status => {
        await reportPayloadError(payloadError(status))
        expect(captureException).toHaveBeenCalledTimes(1)
    }
)

test.each([400, 403, 404])(
    'ignores a Payload client error with status %p',
    async status => {
        await reportPayloadError(payloadError(status))
        expect(captureException).not.toHaveBeenCalled()
    }
)
