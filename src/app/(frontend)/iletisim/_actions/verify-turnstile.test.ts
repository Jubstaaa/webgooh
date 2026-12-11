import {
    afterEach,
    beforeEach,
    describe,
    expect,
    type MockInstance,
    test,
    vi,
} from 'vitest'

import { clientIp, verifyTurnstile } from './verify-turnstile'

function siteverify(body: unknown, init?: ResponseInit) {
    return vi.fn((_url: string, _init: RequestInit) =>
        Promise.resolve(Response.json(body, init))
    )
}

describe('verifyTurnstile', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined)
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    test('fails closed without a secret, never calling Cloudflare', async () => {
        const fetcher = siteverify({ success: true })

        const ok = await verifyTurnstile({
            fetcher,
            secret: undefined,
            token: 'token',
        })

        expect(ok).toBe('unavailable')
        expect(fetcher).not.toHaveBeenCalled()
    })

    test('fails when Cloudflare rejects the token', async () => {
        const ok = await verifyTurnstile({
            fetcher: siteverify({ success: false }),
            secret: 'secret',
            token: 'token',
        })

        expect(ok).toBe('rejected')
    })

    test('fails when siteverify cannot be reached', async () => {
        const ok = await verifyTurnstile({
            fetcher: () => Promise.reject(new Error('network down')),
            secret: 'secret',
            token: 'token',
        })

        expect(ok).toBe('unavailable')
    })

    test('aborts a siteverify call that hangs', async () => {
        const fetcher = vi.fn(
            (_url: string, init: RequestInit) =>
                new Promise<Response>((_resolve, reject) => {
                    if (init.signal?.aborted) reject(new Error('aborted'))
                })
        )
        const spy = vi
            .spyOn(AbortSignal, 'timeout')
            .mockImplementation(() => AbortSignal.abort())

        const ok = await verifyTurnstile({
            fetcher,
            secret: 'secret',
            token: 'token',
        })

        expect(spy).toHaveBeenCalledWith(3000)
        expect(ok).toBe('unavailable')
    })

    test('passes the token, secret and client IP to siteverify', async () => {
        const fetcher = siteverify({ success: true })

        const ok = await verifyTurnstile({
            fetcher,
            ip: '203.0.113.7',
            secret: 'secret',
            token: 'token',
        })

        expect(ok).toBe('ok')
        const body = fetcher.mock.calls[0]?.[1].body as URLSearchParams
        expect(body.get('remoteip')).toBe('203.0.113.7')
        expect(body.get('secret')).toBe('secret')
        expect(body.get('response')).toBe('token')
    })
})

describe('verifyTurnstile logging', () => {
    let consoleError: MockInstance<Console['error']>

    beforeEach(() => {
        consoleError = vi
            .spyOn(console, 'error')
            .mockImplementation(() => undefined)
    })

    afterEach(() => {
        consoleError.mockRestore()
    })

    function verify(fetcher: ReturnType<typeof siteverify>) {
        return verifyTurnstile({ fetcher, secret: 'secret', token: 'token' })
    }

    test.each(['invalid-input-response', 'timeout-or-duplicate'])(
        'stays quiet when a visitor token is rejected with %s',
        async code => {
            const ok = await verify(
                siteverify({ 'error-codes': [code], 'success': false })
            )

            expect(ok).toBe('rejected')
            expect(consoleError).not.toHaveBeenCalled()
        }
    )

    test.each([
        'missing-input-secret',
        'invalid-input-secret',
        'internal-error',
    ])('logs a rejection caused on our side: %s', async code => {
        const ok = await verify(
            siteverify({ 'error-codes': [code], 'success': false })
        )

        expect(ok).toBe('unavailable')
        expect(consoleError).toHaveBeenCalledWith(
            'Turnstile siteverify rejected',
            200,
            [code]
        )
    })

    test('logs and fails on a non-2xx response', async () => {
        const ok = await verify(siteverify({ success: true }, { status: 503 }))

        expect(ok).toBe('unavailable')
        expect(consoleError).toHaveBeenCalledWith(
            'Turnstile siteverify rejected',
            503,
            []
        )
    })

    test('logs and fails on a body it cannot read', async () => {
        const ok = await verify(siteverify({ unexpected: true }))

        expect(ok).toBe('unavailable')
        expect(consoleError).toHaveBeenCalledWith(
            'Turnstile siteverify rejected',
            200,
            []
        )
    })
})

describe('clientIp', () => {
    test('reads the address Cloudflare saw, not a forwarded chain', () => {
        const headers = new Headers({
            'cf-connecting-ip': '203.0.113.7',
            'x-forwarded-for': '6.6.6.6, 203.0.113.7',
        })

        expect(clientIp(headers)).toBe('203.0.113.7')
    })

    test('ignores x-forwarded-for when Cloudflare sent nothing', () => {
        expect(
            clientIp(new Headers({ 'x-forwarded-for': '6.6.6.6' }))
        ).toBeUndefined()
    })
})
