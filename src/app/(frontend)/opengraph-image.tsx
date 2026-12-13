import { ImageResponse } from 'next/og'

export const alt = 'Webgooh'
export const size = { height: 630, width: 1200 }
export const contentType = 'image/png'

export default function OpengraphImage() {
    return new ImageResponse(
        <div
            style={{
                background: '#0b1020',
                color: '#f5f7ff',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                justifyContent: 'center',
                padding: 96,
                width: '100%',
            }}>
            <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: -4 }}>
                Webgooh
            </div>
            <div style={{ color: '#8a93b2', fontSize: 44, marginTop: 24 }}>
                Web · Mobil · UX/UI · SEO · DevOps
            </div>
            <div style={{ color: '#a78bfa', fontSize: 32, marginTop: 64 }}>
                webgooh.tech
            </div>
        </div>,
        size
    )
}
