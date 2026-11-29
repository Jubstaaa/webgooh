import { CDN_BASE } from '@/lib/site.mjs'

export function Logo() {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- Payload admin chrome renders outside the Next image pipeline and loads a static CDN asset
        <img
            alt="Webgooh"
            src={`${CDN_BASE}/static/webgooh-logo.webp`}
            style={{ height: 'auto', maxWidth: '220px', width: '100%' }}
        />
    )
}
