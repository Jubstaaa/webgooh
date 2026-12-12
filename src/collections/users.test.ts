import { afterEach, describe, expect, test, vi } from 'vitest'

vi.mock('@/lib/cloudflare-access', () => ({
    cloudflareAccess: { authenticate: vi.fn(), name: 'cloudflare-access' },
}))

async function usersAuthIn(nodeEnv: string) {
    vi.stubEnv('NODE_ENV', nodeEnv)
    vi.resetModules()
    const { Users } = await import('./users')
    return typeof Users.auth === 'object' ? Users.auth : {}
}

afterEach(() => {
    vi.unstubAllEnvs()
})

describe('Users auth', () => {
    test('locks an account for 15 minutes after 5 failed password logins', async () => {
        const auth = await usersAuthIn('development')

        expect(auth.maxLoginAttempts).toBe(5)
        expect(auth.lockTime).toBe(15 * 60 * 1000)
    })

    test('production signs in through Cloudflare Access only', async () => {
        expect((await usersAuthIn('production')).disableLocalStrategy).toEqual({
            enableFields: true,
            optionalPassword: true,
        })
    })

    test('local development keeps the password form', async () => {
        expect(
            (await usersAuthIn('development')).disableLocalStrategy
        ).toBeUndefined()
    })
})
