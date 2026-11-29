import type { MetadataRoute } from 'next'

import { siteIndexable } from '@/lib/env'
import { SITE_URL } from '@/lib/site.mjs'

const INDEXABLE = siteIndexable(process.env)

export default function robots(): MetadataRoute.Robots {
    if (!INDEXABLE) {
        return {
            rules: { disallow: '/', userAgent: '*' },
        }
    }

    return {
        host: SITE_URL,
        rules: {
            allow: '/',
            disallow: ['/admin', '/api'],
            userAgent: '*',
        },
        sitemap: `${SITE_URL}/sitemap.xml`,
    }
}
