import { describe, expect, mock, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

void mock.module('@sentry/nextjs', () => ({
    captureException: mock(),
    init: mock(),
}))

const { default: ErrorPage } = await import('./error')

describe('ErrorPage', () => {
    test('offers a retry and a way home in Turkish', () => {
        const html = renderToStaticMarkup(
            <ErrorPage error={new Error('boom')} retry={() => {}} />
        )

        expect(html).toContain('<h1')
        expect(html).toContain('Bir şeyler ters gitti')
        expect(html).toMatch(
            /<button[^>]*type="button"[^>]*>Tekrar dene<\/button>/
        )
        expect(html).toMatch(/<a[^>]*href="\/"[^>]*>Ana sayfaya dön<\/a>/)
        expect(html).not.toContain('boom')
    })
})
