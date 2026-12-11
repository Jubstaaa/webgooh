import { afterEach, describe, expect, test } from 'bun:test'

import type * as UsersModule from './users'

const originalEnv = process.env.NODE_ENV

async function usersAuthIn(nodeEnv: string) {
    Object.assign(process.env, { NODE_ENV: nodeEnv })
    const { Users } = (await import(
        `./users?env=${nodeEnv}`
    )) as typeof UsersModule
    return typeof Users.auth === 'object' ? Users.auth : {}
}

afterEach(() => {
    Object.assign(process.env, { NODE_ENV: originalEnv })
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
