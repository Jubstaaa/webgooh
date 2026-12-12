import { describe, expect, test } from 'vitest'

import { adminEmails, parseRuntimeEnv, siteIndexable } from './env'

const complete = {
    DATABASE_URI: 'file:/app/data/webgooh.db',
    PAYLOAD_SECRET: 'a-long-random-secret',
    S3_ACCESS_KEY_ID: 'key-id',
    S3_SECRET_ACCESS_KEY: 'key-secret',
    TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
}

describe('parseRuntimeEnv', () => {
    test('accepts a complete production environment', () => {
        expect(parseRuntimeEnv({ ...complete, UNRELATED: 'x' })).toEqual(
            complete
        )
    })

    test.each(Object.keys(complete))('rejects a missing %s', name => {
        const env: Record<string, string | undefined> = { ...complete }
        Reflect.deleteProperty(env, name)

        expect(() => parseRuntimeEnv(env)).toThrow(name)
    })

    test('rejects an empty PAYLOAD_SECRET', () => {
        expect(() =>
            parseRuntimeEnv({ ...complete, PAYLOAD_SECRET: '' })
        ).toThrow('PAYLOAD_SECRET')
    })

    test('rejects a secret that is only whitespace', () => {
        expect(() =>
            parseRuntimeEnv({ ...complete, PAYLOAD_SECRET: '   ' })
        ).toThrow('PAYLOAD_SECRET')
    })

    test('accepts an Access team domain that is a URL, or none', () => {
        const teamDomain = 'https://webgooh.cloudflareaccess.com'

        expect(
            parseRuntimeEnv({
                ...complete,
                CF_ACCESS_AUD: 'aud',
                CF_ACCESS_TEAM_DOMAIN: teamDomain,
            })
        ).toMatchObject({ CF_ACCESS_TEAM_DOMAIN: teamDomain })
        expect(parseRuntimeEnv(complete)).not.toHaveProperty(
            'CF_ACCESS_TEAM_DOMAIN'
        )
    })

    test.each(['', 'https://key@errors.webgooh.tech/3'])(
        'accepts a GlitchTip DSN that is a URL or empty, as compose passes it unset: %p',
        dsn => {
            expect(() =>
                parseRuntimeEnv({ ...complete, GLITCHTIP_DSN: dsn })
            ).not.toThrow()
        }
    )

    test('rejects a GlitchTip DSN that is not a URL', () => {
        expect(() =>
            parseRuntimeEnv({ ...complete, GLITCHTIP_DSN: 'not a dsn' })
        ).toThrow('GLITCHTIP_DSN')
    })

    test('rejects an Access team domain that is not a URL', () => {
        expect(() =>
            parseRuntimeEnv({
                ...complete,
                CF_ACCESS_TEAM_DOMAIN: 'webgooh.cloudflareaccess.com',
            })
        ).toThrow('CF_ACCESS_TEAM_DOMAIN')
    })

    test('names every missing variable at once', () => {
        expect(() => parseRuntimeEnv({})).toThrow(
            /DATABASE_URI[\s\S]*PAYLOAD_SECRET[\s\S]*S3_ACCESS_KEY_ID[\s\S]*S3_SECRET_ACCESS_KEY[\s\S]*TURNSTILE_SECRET_KEY/
        )
    })
})

describe('Cloudflare Access settings', () => {
    const team = 'https://team.cloudflareaccess.com'

    test('accepts both or neither', () => {
        expect(
            parseRuntimeEnv({
                ...complete,
                CF_ACCESS_AUD: 'aud',
                CF_ACCESS_TEAM_DOMAIN: team,
            }).CF_ACCESS_AUD
        ).toBe('aud')
        expect(parseRuntimeEnv(complete).CF_ACCESS_AUD).toBeUndefined()
    })

    test('rejects a team domain without an audience', () => {
        expect(() =>
            parseRuntimeEnv({ ...complete, CF_ACCESS_TEAM_DOMAIN: team })
        ).toThrow('CF_ACCESS_AUD')
    })

    test('rejects an audience without a team domain', () => {
        expect(() =>
            parseRuntimeEnv({ ...complete, CF_ACCESS_AUD: 'aud' })
        ).toThrow('CF_ACCESS_AUD')
    })
})

describe('siteIndexable', () => {
    test('is true only for the exact string true', () => {
        expect(siteIndexable({ SITE_INDEXABLE: 'true' })).toBe(true)
        expect(siteIndexable({ SITE_INDEXABLE: '1' })).toBe(false)
        expect(siteIndexable({})).toBe(false)
    })
})

describe('adminEmails', () => {
    test('reads a comma-separated list, trimmed and lower-cased', () => {
        expect([
            ...adminEmails({
                ADMIN_EMAILS: ' Owner@Example.com ,b@example.com,',
            }),
        ]).toEqual(['owner@example.com', 'b@example.com'])
    })

    test.each([undefined, '', 'not-an-email,owner@example.com'])(
        'admits nobody for %p',
        value => {
            expect(adminEmails({ ADMIN_EMAILS: value }).size).toBe(0)
        }
    )

    test('parseRuntimeEnv rejects an ADMIN_EMAILS entry that is not an address', () => {
        expect(() =>
            parseRuntimeEnv({ ...complete, ADMIN_EMAILS: 'owner' })
        ).toThrow('ADMIN_EMAILS')
    })
})
