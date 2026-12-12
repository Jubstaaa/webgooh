import type { Access, PayloadRequest } from 'payload'

import { adminEmails } from '@/lib/env'

export const anyone: Access = () => true

export function admin({ req }: { req: PayloadRequest }) {
    const email = req.user?.email

    return (
        email !== undefined && adminEmails(process.env).has(email.toLowerCase())
    )
}
