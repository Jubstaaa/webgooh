import { GlobalRegistrator } from '@happy-dom/global-registrator'
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'

import type { ContactState } from '../_actions/submit-contact'

import { ContactForm } from './contact-form'

describe('ContactForm', () => {
    const html = renderToStaticMarkup(
        <ContactForm
            action={() => Promise.resolve({ status: 'idle' })}
            services={['Web']}
        />
    )

    test.each([
        ['name', 'autocomplete="name"', 'maxLength="100"'],
        ['email', 'autocomplete="email"', 'maxLength="254"'],
        ['phone', 'autocomplete="tel"', 'maxLength="30"'],
        ['company', 'autocomplete="organization"', 'maxLength="150"'],
    ])('renders the %s field with its attributes', (name, complete, max) => {
        const input = new RegExp(`<input[^>]*name="${name}"[^>]*>`).exec(html)

        const markup = input?.[0].toLowerCase()

        expect(markup).toContain(complete)
        expect(markup).toContain(max.toLowerCase())
    })

    test('keeps the honeypot, service select and message field', () => {
        expect(html).toContain('name="company_website"')
        expect(html).toMatch(/<option[^>]*value="Web"[^>]*>Web<\/option>/)
        expect(html).toContain('name="message"')
    })

    describe('in the browser', () => {
        let root: Root

        beforeEach(() => {
            GlobalRegistrator.register({ url: 'http://localhost/' })
            Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
        })

        afterEach(async () => {
            act(() => root.unmount())
            await GlobalRegistrator.unregister()
        })

        async function submit(result: ContactState) {
            const action = mock(() => Promise.resolve(result))
            root = createRoot(
                document.body.appendChild(document.createElement('div'))
            )
            act(() =>
                root.render(<ContactForm action={action} services={[]} />)
            )
            await act(async () => {
                document.querySelector('form')?.dispatchEvent(
                    new SubmitEvent('submit', {
                        bubbles: true,
                        cancelable: true,
                    })
                )
            })

            return action
        }

        test('shows the thank-you message after a successful submit', async () => {
            const action = await submit({
                message: 'Talebiniz alındı.',
                status: 'success',
            })

            expect(action).toHaveBeenCalledTimes(1)
            expect(document.querySelector('[role="status"]')?.textContent).toBe(
                'Teşekkürler!Talebiniz alındı.'
            )
            expect(document.querySelector('form')).toBeNull()
        })

        test('shows the server message and keeps the typed values on error', async () => {
            await submit({
                errors: { email: 'Geçerli bir e-posta girin.' },
                message: 'Gönderilemedi.',
                status: 'error',
                values: { name: 'Ada' },
            })

            expect(document.querySelector('[role="alert"]')?.textContent).toBe(
                'Gönderilemedi.'
            )
            expect(document.body.textContent).toContain(
                'Geçerli bir e-posta girin.'
            )
            expect(
                document.querySelector<HTMLInputElement>('input[name="name"]')
                    ?.defaultValue
            ).toBe('Ada')
        })

        test('falls back to a generic message when the error has none', async () => {
            await submit({ status: 'error' })

            expect(document.querySelector('[role="alert"]')?.textContent).toBe(
                'Lütfen işaretli alanları düzeltip tekrar deneyin.'
            )
        })
    })
})
