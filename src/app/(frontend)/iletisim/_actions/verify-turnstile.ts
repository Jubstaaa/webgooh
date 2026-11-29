import { z } from 'zod'

import { errorSummary } from '@/lib/error-summary'

const SITEVERIFY_URL =
    'https://challenges.cloudflare.com/turnstile/v0/siteverify'

const siteverifyResponse = z.object({
    'error-codes': z.array(z.string()).default([]),
    'success': z.boolean(),
})

const SITEVERIFY_TIMEOUT_MS = 3000

export type TurnstileResult = 'ok' | 'rejected' | 'unavailable'

const VISITOR_ERROR_CODES = new Set([
    'invalid-input-response',
    'timeout-or-duplicate',
])

interface VerifyTurnstileOptions {
    fetcher?: (url: string, init: RequestInit) => Promise<Response>
    ip?: string | undefined
    secret: string | undefined
    token: string
}

export function clientIp(headers: Headers) {
    return headers.get('cf-connecting-ip') ?? undefined
}

export async function verifyTurnstile({
    fetcher = fetch,
    ip,
    secret,
    token,
}: VerifyTurnstileOptions): Promise<TurnstileResult> {
    if (!secret) {
        console.error('TURNSTILE_SECRET_KEY is not set; rejecting submit.')

        return 'unavailable'
    }

    const body = new URLSearchParams({ response: token, secret })
    if (ip) body.set('remoteip', ip)

    try {
        const res = await fetcher(SITEVERIFY_URL, {
            body,
            method: 'POST',
            signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS),
        })
        const parsed = siteverifyResponse.safeParse(await res.json())
        const codes = parsed.success ? parsed.data['error-codes'] : []

        if (
            parsed.success &&
            res.ok &&
            !parsed.data.success &&
            codes.every(code => VISITOR_ERROR_CODES.has(code))
        ) {
            return 'rejected'
        }

        if (
            !res.ok ||
            !parsed.success ||
            codes.some(code => !VISITOR_ERROR_CODES.has(code))
        ) {
            console.error('Turnstile siteverify rejected', res.status, codes)

            return 'unavailable'
        }

        return 'ok'
    } catch (error) {
        console.error('Turnstile siteverify failed', errorSummary(error))

        return 'unavailable'
    }
}
