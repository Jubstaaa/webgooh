import { z } from 'zod'

const required = z.string().trim().min(1)

const emailList = z
    .string()
    .transform(value =>
        value
            .split(',')
            .map(email => email.trim().toLowerCase())
            .filter(Boolean)
    )
    .pipe(z.array(z.email()))

const runtimeEnv = z
    .object({
        ADMIN_EMAILS: emailList.optional(),
        CF_ACCESS_AUD: required.optional(),
        CF_ACCESS_TEAM_DOMAIN: z.url().optional(),
        DATABASE_URI: required,
        GLITCHTIP_DSN: z.url().or(z.literal('')).optional(),
        PAYLOAD_SECRET: required,
        S3_ACCESS_KEY_ID: required,
        S3_SECRET_ACCESS_KEY: required,

        TURNSTILE_SECRET_KEY: required,
    })
    .refine(
        env =>
            Boolean(env.CF_ACCESS_AUD) === Boolean(env.CF_ACCESS_TEAM_DOMAIN),
        {
            error: 'CF_ACCESS_AUD and CF_ACCESS_TEAM_DOMAIN must be set together',
            path: ['CF_ACCESS_AUD'],
        }
    )

export function adminEmails(
    env: Record<string, string | undefined>
): ReadonlySet<string> {
    const result = emailList.safeParse(env.ADMIN_EMAILS ?? '')

    return new Set(result.success ? result.data : [])
}

export function parseRuntimeEnv(env: Record<string, string | undefined>) {
    const result = runtimeEnv.safeParse(env)
    if (!result.success) {
        throw new Error(
            `Invalid server environment:\n${z.prettifyError(result.error)}`
        )
    }

    return result.data
}

export function siteIndexable(env: Record<string, string | undefined>) {
    return env.SITE_INDEXABLE === 'true'
}
