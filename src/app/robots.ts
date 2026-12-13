import type { MetadataRoute } from 'next'

import { siteIndexable } from '@/lib/env'
import { SITE_URL } from '@/lib/site.mjs'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
    if (!siteIndexable(process.env)) {
        return {
            rules: { disallow: '/', userAgent: '*' },
        }
    }

    return {
        rules: {
            allow: '/',
            disallow: ['/admin', '/api'],
            userAgent: '*',
        },
        sitemap: `${SITE_URL}/sitemap.xml`,
    }
}
