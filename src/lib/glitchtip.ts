import type { AfterErrorHook } from 'payload'

import { captureException } from '@sentry/nextjs'

export const reportPayloadError: AfterErrorHook = ({ error }) => {
    if (statusOf(error) >= 500) captureException(error)
}

function statusOf(error: Error & { status?: unknown }): number {
    return typeof error.status === 'number' ? error.status : 500
}
