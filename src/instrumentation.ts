import { initGlitchtip } from '@jubstaa/glitchtip/next'
import * as Sentry from '@sentry/nextjs'

export async function register() {
    initGlitchtip({
        dsn: process.env.GLITCHTIP_DSN,
        release: process.env.NEXT_PUBLIC_RELEASE_ID,
    })

    if (
        process.env.NEXT_RUNTIME !== 'nodejs' ||
        process.env.NODE_ENV !== 'production'
    ) {
        return
    }

    const { parseRuntimeEnv } = await import('@/lib/env')
    parseRuntimeEnv(process.env)

    const { getPayload } = await import('payload')
    const { default: config } = await import('@payload-config')
    await getPayload({ config })
}

export const onRequestError = Sentry.captureRequestError
