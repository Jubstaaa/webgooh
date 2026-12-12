import type { PayloadRequest } from 'payload'

import { afterEach, describe, expect, test, vi } from 'vitest'

import { admin, anyone } from '@/access'

function args(user: unknown) {
    return { req: { user } as PayloadRequest }
}

afterEach(() => {
    vi.unstubAllEnvs()
})

describe('access', () => {
    test('anyone lets visitors read', () => {
        expect(anyone(args(null))).toBe(true)
    })

    test('admin requires a signed-in user on the ADMIN_EMAILS list', () => {
        vi.stubEnv('ADMIN_EMAILS', 'owner@example.com, Editor@Example.com')

        expect(admin(args(null))).toBe(false)
        expect(admin(args({ email: 'owner@example.com', id: 1 }))).toBe(true)
        expect(admin(args({ email: 'EDITOR@example.com', id: 2 }))).toBe(true)
        expect(admin(args({ email: 'visitor@example.com', id: 3 }))).toBe(false)
    })

    test('admin admits nobody without ADMIN_EMAILS', () => {
        vi.stubEnv('ADMIN_EMAILS', '')

        expect(admin(args({ email: 'owner@example.com', id: 1 }))).toBe(false)
    })
})
