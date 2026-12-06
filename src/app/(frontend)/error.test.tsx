import { GlobalRegistrator } from '@happy-dom/global-registrator'
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'

const captureException = mock()

void mock.module('@sentry/nextjs', () => ({
    captureException,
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

    describe('in the browser', () => {
        let root: Root

        beforeEach(() => {
            GlobalRegistrator.register({ url: 'http://localhost/' })
            Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
            captureException.mockClear()
        })

        afterEach(async () => {
            act(() => root.unmount())
            await GlobalRegistrator.unregister()
        })

        test('reports the render error once it mounts', () => {
            const error = new Error('boom')
            root = createRoot(
                document.body.appendChild(document.createElement('div'))
            )
            act(() => root.render(<ErrorPage error={error} retry={() => {}} />))

            expect(captureException).toHaveBeenCalledWith(error)
        })
    })
})
